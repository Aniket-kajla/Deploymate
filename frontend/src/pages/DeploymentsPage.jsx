import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/appStore';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { DeployFlowModal } from '../components/DeployFlowModal';
import { StatusBadge } from '../components/StatusBadge';
import { CardSkeleton } from '../components/Skeleton';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/format';
import { STATUS_FILTER_OPTIONS } from '../config/constants';

export function DeploymentsPage() {
  const loadDeployments = useAppStore((s) => s.loadDeployments);
  const setFilters = useAppStore((s) => s.setFilters);
  const filters = useAppStore((s) => s.filters);
  const deployments = useAppStore((s) => s.deployments);
  const loading = useAppStore((s) => s.deploymentsLoading);
  const getFiltered = useAppStore((s) => s.getFilteredDeployments);
  const toast = useToast();

  const [deployOpen, setDeployOpen] = useState(false);

  useEffect(() => {
    loadDeployments();
  }, [loadDeployments]);

  const list = getFiltered();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm font-semibold text-mint-700 dark:text-mint-300">Deployments</p>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-cream-50">Your applications</h1>
          <p className="mt-2 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
            Search and filter by status. Each row syncs with your backend via the shared Axios client.
          </p>
        </motion.div>
        <Button type="button" className="self-start sm:self-auto" onClick={() => setDeployOpen(true)}>
          New deployment
        </Button>
      </div>

      <Card className="!p-4 sm:!p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <Input
              label="Search"
              placeholder="App, repo, or branch"
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
            />
          </div>
          <div className="md:w-56">
            <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-cream-200">Status</label>
            <select
              className="w-full rounded-xl border border-cream-300/80 bg-white/80 px-3 py-2.5 text-sm text-neutral-900 shadow-sm focus:border-mint-500 focus:outline-none focus:ring-2 focus:ring-mint-400/40 dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-cream-50"
              value={filters.status}
              onChange={(e) => setFilters({ status: e.target.value })}
            >
              {STATUS_FILTER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : list.length === 0 ? (
        <Card className="!p-10 text-center text-sm text-neutral-600 dark:text-neutral-400">
          No deployments match your filters.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((d) => (
            <motion.div key={d.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="!p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-neutral-900 dark:text-cream-50">{d.appName}</p>
                    <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                      {d.projectType || 'frontend'} / {d.sourceKind || 'git'} / {d.branch}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <div className="mt-4 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
                  <p>Updated {formatDate(d.updatedAt)}</p>
                  {d.url ? (
                    <a className="block truncate font-semibold text-mint-700 hover:underline dark:text-mint-300" href={d.url} target="_blank" rel="noreferrer">
                      App: {d.url}
                    </a>
                  ) : (
                    <span className="text-neutral-400">App URL available when live</span>
                  )}
                  {d.serviceUrl ? (
                    <a
                      className="block truncate font-semibold text-sky-700 hover:underline dark:text-sky-300"
                      href={d.serviceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      API: {d.serviceUrl}
                    </a>
                  ) : null}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/logs?deployment=${encodeURIComponent(d.id)}`}
                    className="inline-flex items-center rounded-lg bg-cream-200 px-3 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-cream-300 dark:bg-neutral-800 dark:text-cream-50 dark:hover:bg-neutral-700"
                  >
                    View logs
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <DeployFlowModal
        open={deployOpen}
        onClose={() => setDeployOpen(false)}
        onComplete={() => {
          toast.success('Deployment queued');
          loadDeployments();
        }}
      />
    </div>
  );
}
