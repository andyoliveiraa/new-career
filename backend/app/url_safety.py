"""Outbound URL safety helpers (SSRF protection).

Use ``validate_outbound_url`` before any server-side fetch of a user-supplied URL
and ``safe_get`` to follow redirects while re-validating every hop.
"""
from __future__ import annotations

import asyncio
import ipaddress
import socket
from typing import Iterable, Optional
from urllib.parse import urljoin, urlsplit

import httpx

MAX_REDIRECTS = 5


class UnsafeURLError(ValueError):
    """Raised when a URL is not allowed for outbound requests."""


def host_matches(host: str, allowed_domains: Iterable[str]) -> bool:
    """Exact or subdomain match (never substring)."""
    host = (host or "").strip().lower().rstrip(".")
    for domain in allowed_domains:
        d = domain.strip().lower().rstrip(".")
        if host == d or host.endswith("." + d):
            return True
    return False


def _ip_is_public(ip: ipaddress._BaseAddress) -> bool:
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped:
        ip = ip.ipv4_mapped
    return not (
        ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast
        or ip.is_reserved or ip.is_unspecified
        or (isinstance(ip, ipaddress.IPv4Address) and ip in ipaddress.ip_network("100.64.0.0/10"))
    )


async def _resolve(host: str, port: int) -> list[str]:
    loop = asyncio.get_running_loop()
    try:
        infos = await loop.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    except socket.gaierror as e:
        raise UnsafeURLError(f"Cannot resolve host: {host}") from e
    return list({info[4][0] for info in infos})


async def validate_outbound_url(
    url: str,
    allowed_domains: Optional[Iterable[str]] = None,
    allowed_schemes: Iterable[str] = ("http", "https"),
) -> str:
    """Validate scheme, host, credentials and resolved IPs. Returns the URL."""
    if not url or len(url) > 2048:
        raise UnsafeURLError("Invalid URL")
    parts = urlsplit(url.strip())
    if parts.scheme.lower() not in set(allowed_schemes):
        raise UnsafeURLError("URL scheme not allowed")
    if parts.username or parts.password or "@" in parts.netloc:
        raise UnsafeURLError("Credentials in URL are not allowed")
    host = (parts.hostname or "").lower()
    if not host:
        raise UnsafeURLError("URL has no host")
    if allowed_domains is not None and not host_matches(host, allowed_domains):
        raise UnsafeURLError("Host not allowed")
    try:
        port = parts.port or (443 if parts.scheme.lower() == "https" else 80)
    except ValueError as e:
        raise UnsafeURLError("Invalid port") from e
    try:
        literal = ipaddress.ip_address(host.strip("[]"))
        addresses = [str(literal)]
    except ValueError:
        addresses = await _resolve(host, port)
    for addr in addresses:
        if not _ip_is_public(ipaddress.ip_address(addr.split("%")[0])):
            raise UnsafeURLError("URL resolves to a non-public address")
    return url.strip()


async def safe_get(
    client: httpx.AsyncClient,
    url: str,
    allowed_domains: Optional[Iterable[str]] = None,
    **kwargs,
) -> httpx.Response:
    """GET with manual redirect handling, validating every hop."""
    allowed = list(allowed_domains) if allowed_domains is not None else None
    current = url
    for _ in range(MAX_REDIRECTS + 1):
        await validate_outbound_url(current, allowed)
        resp = await client.get(current, follow_redirects=False, **kwargs)
        if resp.is_redirect and resp.headers.get("location"):
            current = urljoin(current, resp.headers["location"])
            continue
        return resp
    raise UnsafeURLError("Too many redirects")
