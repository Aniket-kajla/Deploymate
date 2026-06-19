import { motion } from 'framer-motion';
import { DEPLOY_STEPS } from '../config/constants';

const order = DEPLOY_STEPS.map((s) => s.id);

export function DeployStepper({ currentStep, progress = 0 }) {
  const idx = Math.max(0, order.indexOf(currentStep));

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between gap-2">
        {DEPLOY_STEPS.map((step, i) => {
          const done = i < idx;
          const active = i === idx;
          return (
            <div key={step.id} className="flex flex-1 flex-col items-center gap-2 text-center">
              <motion.div
                className={`
                  flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ring-2 transition
                  ${done ? 'bg-mint-400 text-neutral-900 ring-mint-500 dark:bg-mint-500' : ''}
                  ${active ? 'bg-mint-200 text-neutral-900 ring-mint-400 dark:bg-mint-900/50 dark:text-mint-100' : ''}
                  ${!done && !active ? 'bg-cream-200 text-neutral-500 ring-cream-300 dark:bg-neutral-800 dark:text-neutral-500 dark:ring-neutral-700' : ''}
                `}
                animate={active ? { scale: [1, 1.06, 1] } : {}}
                transition={{ repeat: active ? Infinity : 0, duration: 1.2 }}
              >
                {done ? '✓' : i + 1}
              </motion.div>
              <span
                className={`hidden text-[11px] font-semibold sm:block ${active ? 'text-neutral-900 dark:text-cream-50' : 'text-neutral-500'}`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200 dark:bg-neutral-800">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-mint-400 to-mint-600"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        />
      </div>
    </div>
  );
}
