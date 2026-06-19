import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/appStore';
import { Card } from '../components/Card';
import { TerminalLog } from '../components/TerminalLog';
import { Skeleton } from '../components/Skeleton';
import { useToast } from '../hooks/useToast';

export function LogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const deploymentId = searchParams.get('deployment') || '';

  const loadDeployments = useAppStore((s) => s.loadDeployments);
  const deployments = useAppStore((s) => s.deployments);
  const loadLogs = useAppStore((s) => s.loadLogs);
  const logsLines = useAppStore((s) => s.logsLines);
  const logsLoading = useAppStore((s) => s.logsLoading);
  const toast = useToast();

  const [localId, setLocalId] = useState(deploymentId);

  useEffect(() => {
    loadDeployments();
  }, [loadDeployments]);

  useEffect(() => {
    setLocalId(deploymentId);
  }, [deploymentId]);

  const effectiveId = localId || deployments[0]?.id || '';

  useEffect(() => {
    if (!effectiveId) return undefined;
    loadLogs(effectiveId);
    const t = setInterval(() => loadLogs(effectiveId), 2800);
    return () => clearInterval(t);
  }, [effectiveId, loadLogs]);

  const handleSelect = (id) => {
    setLocalId(id);
    const next = new URLSearchParams(searchParams);
    next.set('deployment', id);
    setSearchParams(next, { replace: true });
  };

  const handleCopy = useCallback(async () => {
    const text = logsLines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Logs copied to clipboard');
    } catch {
      toast.error('Unable to copy logs');
    }
  }, [logsLines, toast]);

  const options = useMemo(
    () =>
      deployments.map((d) => ({
        id: d.id,
        label: `${d.appName} (${d.branch})`,
      })),
    [deployments]
  );

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-semibold text-mint-700 dark:text-mint-300">Logs</p>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-cream-50">Deployment output</h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
          Terminal-style stream powered by <code className="rounded bg-cream-200 px-1 py-0.5 text-xs dark:bg-neutral-800">logService.fetchLogs</code>. Polling keeps the view fresh while builds run.
        </p>
      </motion.div>

      <Card className="!p-5">
        <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-cream-200">Deployment</label>
        <select
          className="w-full max-w-md rounded-xl border border-cream-300/80 bg-white/80 px-3 py-2.5 text-sm text-neutral-900 shadow-sm focus:border-mint-500 focus:outline-none focus:ring-2 focus:ring-mint-400/40 dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-cream-50"
          value={effectiveId}
          onChange={(e) => handleSelect(e.target.value)}
        >
          {options.length === 0 ? <option value="">No deployments yet</option> : null}
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </Card>

      {logsLoading && logsLines.length === 0 ? (
        <Skeleton className="h-[320px] w-full rounded-xl" />
      ) : (
        <TerminalLog lines={logsLines} onCopy={handleCopy} />
      )}
    </div>
  );
}
