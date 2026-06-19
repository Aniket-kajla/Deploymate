import { motion } from 'framer-motion';

export function Card({ children, className = '', ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`
        rounded-2xl border border-cream-200/90 bg-white/90 p-6 shadow-card backdrop-blur-sm
        dark:border-neutral-800 dark:bg-neutral-900/80
        ${className}
      `}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
