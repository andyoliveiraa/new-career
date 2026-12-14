import React, { useState, useEffect, useRef } from 'react';
import type { ScanRecord } from '../types';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../firebase';
import { Play, CheckCircle2, AlertCircle } from 'lucide-react';

interface ScraperViewProps {
  onScanCompleted?: () => void;
}

export const ScraperView: React.FC<ScraperViewProps> = ({ onScanCompleted }) => {
  const { showToast } = useToast();
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState('Software Engineer');
  const [location, setLocation] = useState('Lisboa');
  const [sources, setSources] = useState<string[]>(['netempregos', 'ats']);
  const [limit, setLimit] = useState(25);
  const [maxPages, setMaxPages] = useState(3);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | ''>('');
  const [scanning, setScanning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const pollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadHistory();
    return () => {
      if (pollTimerRef.current) {
        window.clearInterval(pollTimerRef.current);
      }
    };
  }, []);

  const loadHistory = async () => {
    try {
      const data = await api.getScanHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSource = (sourceId: string) => {
    if (sources.includes(sourceId)) {
      if (sources.length > 1) {
        setSources(sources.filter((s) => s !== sourceId));
      }
    } else {
      setSources([...sources, sourceId]);
    }
  };

  const handleStartScan = async () => {
    if (sources.length === 0) {
      showToast(t('scraper.selectOneSource'), 'error');
      return;
    }

    const cleanQuery = query.trim();
    const cleanLocation = location.trim();
    if (!cleanQuery && !cleanLocation) {
      showToast(t('scraper.queryOrLocationRequired'), 'error');
      return;
    }

    if (pollTimerRef.current) {
      window.clearInterval(pollTimerRef.current);
    }

    setScanning(true);
    setLogs([
      cleanQuery
        ? t('scraper.startingLog', { query: cleanQuery, location: cleanLocation || '-' })
        : t('scraper.startingLogLocationOnly', { location: cleanLocation }),
    ]);

    try {
      const res = await api.triggerScan(
        sources,
        cleanQuery,
        cleanLocation,
        limit,
        maxPages,
        maxDistanceKm === '' ? undefined : maxDistanceKm
      );
      trackEvent('scan_started', {
        sources: sources.join(','),
        has_query: Boolean(cleanQuery),
        has_location: Boolean(cleanLocation),
        max_pages: maxPages,
        max_distance_km: maxDistanceKm === '' ? undefined : maxDistanceKm,
      });
      setLogs((prev) => [...prev, res.message]);

      const scanId = res.scan_id;
      const pollOnce = async () => {
        try {
          const statusRec = await api.getScanStatus(scanId);
          if (statusRec.logs && statusRec.logs.length > 0) {
            setLogs(statusRec.logs);
          }
          if (statusRec.status === 'completed' || statusRec.status === 'failed') {
            if (pollTimerRef.current) {
              window.clearInterval(pollTimerRef.current);
              pollTimerRef.current = null;
            }
            setScanning(false);
            await loadHistory();
            if (statusRec.status === 'completed') {
              trackEvent('scan_completed', {
                total_found: statusRec.total_found,
                total_new: statusRec.total_new,
              });
              showToast(t('scraper.scanDoneToast', { count: statusRec.total_new }), 'success');
              if (onScanCompleted) onScanCompleted();
            } else {
              trackEvent('scan_failed');
              showToast(statusRec.error_message || t('scraper.scanFailedToast'), 'error');
            }
          }
        } catch (pollErr) {
          console.error('Failed to poll scan status:', pollErr);
        }
      };

      pollTimerRef.current = window.setInterval(pollOnce, 1200);
      setTimeout(pollOnce, 600);
    } catch (err: any) {
      setLogs((prev) => [...prev, `${t('scraper.scanStartError')} ${err.message || String(err)}`]);
      showToast(err.message || t('scraper.scanStartError'), 'error');
      setScanning(false);
    }
  };

  const sourceCards = [
    { id: 'netempregos', label: t('scraper.sourceNetEmpregosLabel'), desc: t('scraper.sourceNetEmpregosDesc') },
    { id: 'ats', label: t('scraper.sourceAtsLabel'), desc: t('scraper.sourceAtsDesc') },
    { id: 'google', label: t('scraper.sourceGoogleLabel'), desc: t('scraper.sourceGoogleDesc') },
    { id: 'jobspy', label: t('scraper.sourceJobSpyLabel'), desc: t('scraper.sourceJobSpyDesc') },
  ];

  return (
    <div className="space-y-8">
      <header className="min-w-0">
        <h1>{t('scraper.title')}</h1>
        <p className="mt-2 max-w-measure text-ink-2">{t('scraper.subtitle')}</p>
      </header>

      <section aria-labelledby="scan-form-title" className="nc-surface space-y-6 p-6">
        <h2 id="scan-form-title" className="visually-hidden">{t('scraper.title')}</h2>
        <fieldset className="min-w-0">
          <legend className="nc-label">{t('scraper.sourcesLabel')}</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {sourceCards.map((src) => {
              const isChecked = sources.includes(src.id);
              return (
                <label
                  key={src.id}
                  htmlFor={`scan-source-${src.id}`}
                  className={`flex min-w-0 cursor-pointer gap-3 rounded-control border p-3 transition-colors hover:border-rule-strong active:bg-paper-3 ${
                    isChecked ? 'border-accent bg-accent-soft' : 'border-rule bg-surface'
                  }`}
                >
                  <input
                    id={`scan-source-${src.id}`}
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSource(src.id)}
                    className="mt-1 accent-accent"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{src.label}</span>
                    <span className="mt-1 block text-sm text-ink-2">{src.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${sources.includes('netempregos') ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
          <div className="min-w-0">
            <label htmlFor="scan-query" className="nc-label">{t('scraper.queryLabel')}</label>
            <input id="scan-query" type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('scraper.queryPlaceholder')} className="nc-control w-full" />
          </div>

          <div className="min-w-0">
            <label htmlFor="scan-location" className="nc-label">{t('scraper.locationLabel')}</label>
            <input id="scan-location" type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder={t('scraper.locationPlaceholder')} className="nc-control w-full" />
          </div>

          <div className="min-w-0">
            <label htmlFor="scan-distance" className="nc-label">{t('scraper.distanceLabel')}</label>
            <select id="scan-distance" value={maxDistanceKm} onChange={(e) => setMaxDistanceKm(e.target.value ? Number(e.target.value) : '')} className="nc-control w-full">
              <option value="">{t('scraper.distanceAny')}</option>
              {[10, 20, 30, 40, 50, 60].map((km) => (
                <option key={km} value={km}>{km} km</option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="scan-limit" className="nc-label">{t('scraper.limitLabel')}</label>
            <input id="scan-limit" type="number" min={1} max={100} value={limit} onChange={(e) => setLimit(Math.max(1, Math.min(100, Number(e.target.value) || 20)))} className="nc-control num w-full" />
          </div>

          {sources.includes('netempregos') && (
            <div className="min-w-0">
              <label htmlFor="scan-max-pages" className="nc-label">{t('scraper.maxPagesLabel')}</label>
              <input id="scan-max-pages" type="number" min={1} max={20} value={maxPages} onChange={(e) => setMaxPages(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} className="nc-control num w-full" />
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-rule pt-6">
          <button type="button" onClick={handleStartScan} disabled={scanning} aria-busy={scanning || undefined} className="nc-btn nc-btn--primary">
            {scanning
              ? <span className="nc-spinner" aria-hidden="true" />
              : <Play className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />}
            {scanning ? t('scraper.scanning') : t('scraper.startScan')}
          </button>
        </div>
      </section>

      {logs.length > 0 && (
        <section aria-labelledby="scan-log-title" className="nc-surface p-6">
          <h2 id="scan-log-title" className="text-lg">{t('scraper.liveConsole')}</h2>
          <ol role="log" aria-live="polite" className="mt-4 max-h-52 divide-y divide-rule overflow-y-auto border-y border-rule">
            {logs.map((log, idx) => (
              <li key={idx} className="py-2 text-sm text-ink-2">{log}</li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="scan-history-title" className="nc-surface p-6">
        <h2 id="scan-history-title" className="text-lg">{t('scraper.historyTitle')}</h2>

        {history.length === 0 ? (
          <p className="mt-4 border-t border-rule pt-6 text-ink-2">{t('scraper.emptyHistory')}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-rule text-muted">
                <tr>
                  <th scope="col" className="pb-2 pr-4 font-medium">{t('scraper.colDate')}</th>
                  <th scope="col" className="pb-2 pr-4 font-medium">{t('scraper.colSources')}</th>
                  <th scope="col" className="pb-2 pr-4 font-medium">{t('scraper.colQuery')}</th>
                  <th scope="col" className="pb-2 pr-4 font-medium">{t('scraper.colLocation')}</th>
                  <th scope="col" className="pb-2 pr-4 font-medium">{t('scraper.colStatus')}</th>
                  <th scope="col" className="pb-2 pr-4 text-right font-medium">{t('scraper.colFound')}</th>
                  <th scope="col" className="pb-2 pr-4 text-right font-medium">{t('scraper.colNew')}</th>
                  <th scope="col" className="pb-2 text-right font-medium">{t('scraper.colDuration')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {history.map((h) => (
                  <tr key={h.id} className="transition-colors hover:bg-paper">
                    <td className="num py-3 pr-4 text-ink-2">{new Date(h.executed_at).toLocaleString(locale)}</td>
                    <td className="py-3 pr-4 font-medium text-ink">{h.engine}</td>
                    <td className="py-3 pr-4 text-ink">{h.query ? h.query : <span className="text-muted">{t('scraper.allRoles')}</span>}</td>
                    <td className="py-3 pr-4 text-ink-2">{h.location || '-'}</td>
                    <td className="py-3 pr-4">
                      <span className={`inline-flex items-center gap-2 ${h.status === 'completed' ? 'text-accent-deep' : h.status === 'failed' ? 'text-error' : 'text-muted'}`}>
                        {h.status === 'completed' && <CheckCircle2 className="h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />}
                        {h.status === 'failed' && <AlertCircle className="h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />}
                        {h.status !== 'completed' && h.status !== 'failed' && <span className="nc-spinner" aria-hidden="true" />}
                        <span>{h.status}</span>
                      </span>
                    </td>
                    <td className="num py-3 pr-4 text-right font-medium text-ink">{h.total_found}</td>
                    <td className="num py-3 pr-4 text-right font-medium text-accent-deep">+{h.total_new}</td>
                    <td className="num py-3 text-right text-muted">{h.duration_seconds ? `${h.duration_seconds}s` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
