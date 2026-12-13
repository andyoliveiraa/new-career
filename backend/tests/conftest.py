import atexit
import hashlib
import os
import shutil
import tempfile

# Force isolated local test storage and disable live Cloud Firestore during pytest runs
_TEST_TMP_DIR = tempfile.mkdtemp(prefix="new_career_pytest_")
os.environ["USE_FIREBASE"] = "false"
os.environ["REDIS_URL"] = ""  # testes usam o rate limiter em memória
os.environ["STORAGE_DIR"] = os.path.join(_TEST_TMP_DIR, "storage")
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{os.path.join(_TEST_TMP_DIR, 'test_new_career.db')}"

# Credenciais de admin exclusivas dos testes (nunca usar as reais).
# Variáveis de ambiente têm prioridade sobre o .env no pydantic-settings.
TEST_ADMIN_PASSWORD = "pytest-admin-not-a-real-password"
_salt = os.urandom(16)
_key = hashlib.pbkdf2_hmac("sha256", TEST_ADMIN_PASSWORD.encode("utf-8"), _salt, 100000)
os.environ["ADMIN_EMAIL"] = "admin@pytest.local"
os.environ["ADMIN_PASSWORD_HASH"] = f"{_salt.hex()}${_key.hex()}"
os.environ["TEST_ADMIN_PASSWORD"] = TEST_ADMIN_PASSWORD


import pytest  # noqa: E402


@pytest.fixture(autouse=True)
def _reset_rate_limits():
    from backend.app.rate_limit import reset_all
    reset_all()
    yield
    reset_all()


def _cleanup_test_dir() -> None:
    shutil.rmtree(_TEST_TMP_DIR, ignore_errors=True)


atexit.register(_cleanup_test_dir)
