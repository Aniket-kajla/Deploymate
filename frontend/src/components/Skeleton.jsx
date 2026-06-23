import { motion } from 'framer-motion';

export function Skeleton({ className = '' }) {
  return (
    <motion.div
      className={`animate-pulse rounded-xl bg-cream-200/90 dark:bg-neutral-800 ${className}`}
      initial={{ opacity: 0.6 }}
      animate={{ opacity: [0.6, 1, 0.6] }}
      transition={{ repeat: Infinity, duration: 1.6 }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-cream-200 bg-white/80 p-6 dark:border-neutral-800 dark:bg-neutral-900/60">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  );
}
