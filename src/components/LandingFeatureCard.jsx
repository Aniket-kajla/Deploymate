import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function LandingFeatureCard({ feature, index }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group relative h-full"
    >
      <motion.div
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
        }}
        className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-cream-200/90 bg-white/65 p-5 shadow-card backdrop-blur-md transition-colors duration-500 dark:border-neutral-800 dark:bg-neutral-900/65"
        animate={{
          y: hovered ? -6 : 0,
          borderColor: hovered ? 'rgba(128, 239, 128, 0.55)' : undefined,
          boxShadow: hovered
            ? '0 0 0 1px rgba(128,239,128,0.45), 0 18px 48px -12px rgba(128,239,128,0.28), 0 24px 64px -16px rgba(0,0,0,0.12)'
            : '0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)',
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      >
        {/* Cursor-follow spotlight — light mode only stronger; dark stays subtle so text stays readable */}
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-50 transition-opacity duration-500 group-hover:opacity-90 dark:opacity-[0.18] dark:group-hover:opacity-[0.32]"
          style={{
            background:
              'radial-gradient(520px circle at var(--mx,50%) var(--my,45%), rgba(128,239,128,0.34) 0%, rgba(74,222,128,0.14) 32%, rgba(128,239,128,0.05) 52%, transparent 68%)',
          }}
        />
        {/* White “specular” wash — light mode only; in dark it blows out cream text */}
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
          style={{
            background:
              'radial-gradient(380px circle at var(--mx,50%) var(--my,45%), rgba(255,255,255,0.45) 0%, transparent 58%)',
          }}
        />

        <div className="relative z-10 flex items-start gap-3">
          <motion.span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mint-200/95 text-2xl shadow-[0_0_24px_rgba(128,239,128,0.4)] dark:bg-mint-900/55 dark:shadow-[0_0_28px_rgba(128,239,128,0.2)]"
            animate={{ rotate: hovered ? [0, -6, 6, 0] : 0, scale: hovered ? 1.06 : 1 }}
            transition={{ duration: 0.55 }}
            aria-hidden
          >
            {feature.icon}
          </motion.span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-cream-50 dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {feature.title}
            </h3>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300 dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              {feature.tagline}
            </p>
          </div>
          <motion.span
            className="shrink-0 rounded-full border border-mint-400/40 bg-mint-100/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mint-900 shadow-[0_0_16px_rgba(128,239,128,0.35)] dark:border-mint-600 dark:bg-mint-950/60 dark:text-mint-100"
            animate={{ opacity: hovered ? 1 : 0.72, scale: hovered ? 1.03 : 1 }}
          >
            More
          </motion.span>
        </div>

        <AnimatePresence initial={false} mode="wait">
          {hovered ? (
            <motion.div
              key="detail"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 overflow-hidden"
            >
              <ul className="mt-4 space-y-2 border-t border-mint-300/40 pt-4 text-sm text-neutral-800 dark:border-mint-600/30 dark:text-cream-50 dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {feature.highlights.map((line, i) => (
                  <motion.li
                    key={line}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.4, ease: 'easeOut' }}
                    className="flex gap-2"
                  >
                    <span className="mt-0.5 text-mint-600 drop-shadow-[0_0_8px_rgba(128,239,128,0.6)] dark:text-mint-400">
                      ✓
                    </span>
                    <span>{line}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="relative z-10 mt-4 text-xs font-medium text-mint-700/95 dark:text-mint-200 dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
            >
              Hover for full details →
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.article>
  );
}
