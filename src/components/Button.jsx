import { motion } from 'framer-motion';

const btnGlow =
  'ring-2 ring-transparent ring-offset-2 transition-[box-shadow,ring-color,transform,background-color] duration-300 hover:ring-mint-500/90 hover:shadow-[0_0_0_1px_rgba(128,239,128,0.5),0_0_22px_rgba(0,255,153,0.35)] dark:ring-offset-neutral-950 dark:hover:ring-mint-400/85 dark:hover:shadow-[0_0_0_1px_rgba(74,222,128,0.45),0_0_28px_rgba(34,197,94,0.25)]';

const variants = {
  primary: `relative bg-mint-400 text-neutral-900 shadow-sm ring-offset-cream-100 hover:bg-mint-500 dark:bg-mint-500 dark:ring-offset-neutral-900 dark:hover:bg-mint-400 ${btnGlow}`,
  secondary: `relative bg-cream-200 text-neutral-900 shadow-sm ring-offset-cream-100 hover:bg-cream-300 dark:bg-neutral-800 dark:text-cream-100 dark:ring-offset-neutral-900 dark:hover:bg-neutral-700 ${btnGlow}`,
  ghost: `relative bg-transparent text-neutral-800 ring-offset-cream-100 hover:bg-cream-200/80 dark:text-cream-100 dark:ring-offset-neutral-950 dark:hover:bg-neutral-800 ${btnGlow}`,
  danger: 'relative bg-red-500 text-white ring-2 ring-transparent ring-offset-2 ring-offset-cream-100 hover:bg-red-600 hover:ring-red-400/80 hover:shadow-[0_0_20px_rgba(248,113,113,0.4)] dark:ring-offset-neutral-950',
};

export function Button({
  children,
  className = '',
  variant = 'primary',
  disabled,
  type = 'button',
  ...rest
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`
        inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold
        transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-mint-600 disabled:cursor-not-allowed disabled:opacity-50
        ${variants[variant] ?? variants.primary}
        ${className}
      `}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
