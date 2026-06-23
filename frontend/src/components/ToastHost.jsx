import { AnimatePresence, motion } from 'framer-motion';
import { useToastStore } from '../store/toastStore';

const styles = {
  success: 'border-mint-400/60 bg-mint-50 text-neutral-900 dark:bg-mint-900/30 dark:text-mint-100',
  error: 'border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100',
  info: 'border-cream-300 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-cream-50',
};

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-full max-w-sm flex-col gap-2 p-2 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-soft ${styles[t.type]}`}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium leading-snug">{t.message}</p>
              <button
                type="button"
                className="shrink-0 rounded-lg px-1 text-xs opacity-70 hover:opacity-100"
                onClick={() => dismiss(t.id)}
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
