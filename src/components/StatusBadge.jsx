const tone = {
  live: 'bg-mint-200 text-mint-900 ring-mint-400/40 dark:bg-mint-900/40 dark:text-mint-100',
  building: 'bg-amber-100 text-amber-900 ring-amber-300/50 dark:bg-amber-950/50 dark:text-amber-100',
  deploying: 'bg-sky-100 text-sky-900 ring-sky-300/50 dark:bg-sky-950/50 dark:text-sky-100',
  fetching: 'bg-violet-100 text-violet-900 ring-violet-300/40 dark:bg-violet-950/40 dark:text-violet-100',
  queued: 'bg-cream-200 text-neutral-800 ring-cream-400/40 dark:bg-neutral-800 dark:text-cream-100',
  failed: 'bg-red-100 text-red-900 ring-red-300/40 dark:bg-red-950/40 dark:text-red-100',
};

export function StatusBadge({ status }) {
  const s = (status || '').toLowerCase();
  const cls = tone[s] || 'bg-neutral-100 text-neutral-800 ring-neutral-300/40 dark:bg-neutral-800 dark:text-cream-100';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${cls}`}
    >
      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Unknown'}
    </span>
  );
}
