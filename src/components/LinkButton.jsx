import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const glowHover =
  'ring-2 ring-transparent ring-offset-2 transition-[box-shadow,ring-color,transform,background-color] duration-300 hover:ring-mint-500/90 hover:shadow-[0_0_0_1px_rgba(128,239,128,0.5),0_0_22px_rgba(0,255,153,0.35),0_0_48px_rgba(128,239,128,0.15)] dark:ring-offset-neutral-950 dark:hover:ring-mint-400/85 dark:hover:shadow-[0_0_0_1px_rgba(74,222,128,0.45),0_0_28px_rgba(34,197,94,0.25)]';

const variants = {
  primary: `bg-mint-400 text-neutral-900 shadow-sm ring-offset-cream-100 hover:bg-mint-500 dark:bg-mint-500 dark:hover:bg-mint-400 dark:ring-offset-neutral-900 ${glowHover}`,
  secondary: `bg-cream-200 text-neutral-900 shadow-sm ring-offset-cream-100 hover:bg-cream-300 dark:bg-neutral-800 dark:text-cream-100 dark:hover:bg-neutral-700 dark:ring-offset-neutral-900 ${glowHover}`,
  ghost: `bg-transparent text-neutral-800 ring-offset-cream-100 hover:bg-cream-200/80 dark:text-cream-100 dark:hover:bg-neutral-800 dark:ring-offset-neutral-950 ${glowHover}`,
};

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-600';

export function LinkButton({ to, variant = 'primary', className = '', children }) {
  const cls = `${base} ${variants[variant] ?? variants.primary} ${className}`;
  return (
    <motion.span whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="inline-flex rounded-xl">
      <Link to={to} className={cls}>
        {children}
      </Link>
    </motion.span>
  );
}
