import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/appStore';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { DeployFlowModal } from '../components/DeployFlowModal';
import { StatusBadge } from '../components/StatusBadge';
import { Skeleton } from '../components/Skeleton';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/format';

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const loadDeployments = useAppStore((s) => s.loadDeployments);
  const deployments = useAppStore((s) => s.deployments);
  const loading = useAppStore((s) => s.deploymentsLoading);
  const toast = useToast();

  const [deployOpen, setDeployOpen] = useState(false);

  useEffect(() => {
    loadDeployments();
  }, [loadDeployments]);

  const liveCount = deployments.filter((d) => d.status === 'live').length;
  const inProgress = deployments.filter((d) => ['queued', 'fetching', 'building', 'deploying'].includes(d.status)).length;

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
        <p className="text-sm font-semibold text-mint-700 dark:text-mint-300">Overview</p>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-cream-50">
          Hello, {user?.name || 'there'}
        </h1>
        <p className="max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
          DeployMate connects to your API at the URL from <code className="rounded bg-cream-200 px-1 py-0.5 text-xs dark:bg-neutral-800">VITE_API_BASE_URL</code>. Toggle mock mode off when your backend is live.
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="!p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Live apps</p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-16" />
          ) : (
            <p className="mt-2 text-3xl font-bold text-neutral-900 dark:text-cream-50">{liveCount}</p>
          )}
        </Card>
        <Card className="!p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">In progress</p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-16" />
          ) : (
            <p className="mt-2 text-3xl font-bold text-neutral-900 dark:text-cream-50">{inProgress}</p>
          )}
        </Card>
        <Card className="!p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Total deployments</p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-16" />
          ) : (
            <p className="mt-2 text-3xl font-bold text-neutral-900 dark:text-cream-50">{deployments.length}</p>
          )}
        </Card>
      </div>

      <Card className="relative overflow-hidden !p-8">
        <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-mint-200/40 to-transparent dark:from-mint-900/20 md:block" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-cream-50">Quick deploy</h2>
            <p className="max-w-md text-sm text-neutral-600 dark:text-neutral-400">
              Ship a GitHub repository to production in one flow. Configure branch, app name, and environment variables
              before you confirm.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Button type="button" onClick={() => setDeployOpen(true)}>
              Start deployment
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/deployments')}>
              View all
            </Button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-cream-50">Recent activity</h2>
          <Link className="text-sm font-semibold text-mint-700 hover:underline dark:text-mint-300" to="/deployments">
            Manage deployments
          </Link>
        </div>
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : deployments.length === 0 ? (
          <Card className="!p-6 text-sm text-neutral-600 dark:text-neutral-400">No deployments yet. Start your first one above.</Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {deployments.slice(0, 4).map((d) => (
              <Card key={d.id} className="!p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-neutral-900 dark:text-cream-50">{d.appName}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {d.projectType || 'frontend'} / {d.sourceKind || 'git'} / {d.branch}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">Updated {formatDate(d.updatedAt)}</p>
                {d.url ? (
                  <a
                    className="mt-2 inline-block text-sm font-semibold text-mint-700 hover:underline dark:text-mint-300"
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    App: {d.url}
                  </a>
                ) : null}
                {d.serviceUrl ? (
                  <a
                    className="mt-2 block text-sm font-semibold text-sky-700 hover:underline dark:text-sky-300"
                    href={d.serviceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    API: {d.serviceUrl}
                  </a>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </div>

      <DeployFlowModal
        open={deployOpen}
        onClose={() => setDeployOpen(false)}
        onComplete={() => {
          toast.success('Deployment started');
          loadDeployments();
        }}
      />
    </div>
  );
}
