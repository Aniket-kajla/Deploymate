import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LANDING_FEATURES } from '../data/landingFeatures';
import { LandingFeatureCard } from '../components/LandingFeatureCard';
import { LinkButton } from '../components/LinkButton';
import { CursorGlowLayer } from '../components/CursorGlowLayer';
import { MarqueeStrip } from '../components/MarqueeStrip';
import { useTheme } from '../hooks/useTheme';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuthStore } from '../store/authStore';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (custom) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: 0.08 * (typeof custom === 'number' ? custom : 0), ease: [0.22, 1, 0.36, 1] },
  }),
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.18 },
  },
};

const item = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export function LandingPage() {
  const token = useAuthStore((s) => s.token);
  const { theme, toggle } = useTheme();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-cream-100 text-neutral-900 dark:bg-surface-dark dark:text-cream-50">
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(128,239,128,0.22),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(128,239,128,0.1),transparent)]" />

      <CursorGlowLayer />

      <motion.div
        className="pointer-events-none absolute -right-24 top-1/3 z-0 h-96 w-96 rounded-full bg-mint-300/25 blur-3xl dark:bg-mint-700/18"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1, x: [0, 24, 0], y: [0, 16, 0] }}
        transition={{
          opacity: { duration: 1.2, ease: 'easeOut' },
          scale: { duration: 1.2, ease: 'easeOut' },
          x: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
        }}
      />
      <motion.div
        className="pointer-events-none absolute left-1/2 top-32 z-0 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-900/15"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.3, 0.6, 0.3], scale: [0.8, 1.2, 0.8], y: [0, 30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute -left-20 bottom-0 z-0 h-80 w-80 rounded-full bg-cream-300/35 blur-3xl dark:bg-mint-900/12"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.45, 0.75, 0.45], x: [0, -20, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-[40] border-b border-cream-200/60 bg-cream-50/90 shadow-sm backdrop-blur-md dark:border-neutral-800/80 dark:bg-neutral-950/80"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="group flex items-center gap-2">
            <motion.div
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-400 text-sm font-black text-neutral-900 shadow-[0_0_24px_rgba(128,239,128,0.45)] transition-shadow group-hover:shadow-[0_0_36px_rgba(128,239,128,0.65)] dark:bg-mint-500"
              whileHover={{ scale: 1.05, rotate: -3 }}
              whileTap={{ scale: 0.97 }}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              DM
            </motion.div>
            <div>
              <p className="text-sm font-bold leading-tight">DeployMate</p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">One-click deployments</p>
            </div>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle theme={theme} onToggle={toggle} />
            <LinkButton to="/login" variant="ghost" className="!px-3 !py-2 text-sm">
              Sign in
            </LinkButton>
            <LinkButton to="/signup" className="!px-4 !py-2 text-sm">
              Sign up
            </LinkButton>
          </div>
        </div>
      </motion.header>

      <main className="relative z-20 mx-auto max-w-6xl px-4 pb-24 pt-28 sm:pt-32">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.div
            variants={item}
            whileHover={{ scale: 1.05 }}
            className="mb-4 inline-flex items-center rounded-full border border-mint-400/55 bg-mint-100/85 px-3 py-1 text-xs font-semibold text-mint-900 shadow-[0_0_28px_rgba(128,239,128,0.25)] transition-colors hover:bg-mint-200/90 dark:border-mint-600 dark:bg-mint-950/55 dark:text-mint-100 dark:hover:bg-mint-900/60"
          >
            <motion.span
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500"
            />
            From GitHub branch to live URL — without the busywork
          </motion.div>
          <motion.h1
            variants={item}
            className="text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl dark:text-cream-50"
          >
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.15 }}>
              Deploy in{' '}
            </motion.span>
            <motion.span
              className="inline-block bg-gradient-to-r from-mint-600 via-emerald-500 to-mint-500 bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(128,239,128,0.35)] dark:from-mint-300 dark:via-mint-400 dark:to-emerald-300 dark:drop-shadow-[0_0_32px_rgba(128,239,128,0.25)]"
              animate={{ opacity: [1, 0.82, 1], scale: [1, 1.02, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              one click
            </motion.span>
          </motion.h1>
          <motion.p
            variants={item}
            className="mx-auto mt-5 max-w-2xl text-base text-neutral-600 sm:text-lg dark:text-neutral-400"
          >
            DeployMate is your control plane for releases: connect a repository, pick a branch, set environment
            variables, and deploy with one action. Follow every build with live logs, status, and URLs — built for
            teams who want Vercel-style speed with room for their own backend and infrastructure.
          </motion.p>
          <motion.div variants={item} className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <LinkButton to="/signup" className="!px-8 !py-3 text-base">
                Get started free
              </LinkButton>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <LinkButton to="/login" variant="secondary" className="!px-8 !py-3 text-base">
                I have an account
              </LinkButton>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20"
        >
          <div className="mb-8 flex flex-col gap-2 text-center sm:mb-10">
            <motion.h2
              custom={0}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="text-2xl font-bold text-neutral-900 dark:text-cream-50"
            >
              What we provide
            </motion.h2>
            <motion.p
              custom={1}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="text-sm text-neutral-600 dark:text-neutral-400"
            >
              Pipelines, configuration, observability, and collaboration — the capabilities that make DeployMate a
              serious deployment platform, not just a pretty UI.
            </motion.p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LANDING_FEATURES.map((f, i) => (
              <LandingFeatureCard key={f.id} feature={f} index={i} />
            ))}
          </div>
        </motion.div>

        <MarqueeStrip />

        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{
            boxShadow: '0 0 0 1px rgba(128,239,128,0.35), 0 24px 80px -24px rgba(128,239,128,0.18)',
          }}
          className="mt-8 rounded-3xl border border-cream-200/90 bg-gradient-to-br from-white/90 via-cream-50/90 to-mint-100/50 p-8 text-center shadow-soft transition-shadow duration-500 dark:border-neutral-800 dark:from-neutral-900/90 dark:via-neutral-900/70 dark:to-mint-950/30 sm:p-12"
        >
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-2xl font-bold text-neutral-900 dark:text-cream-50"
          >
            Ready to deploy?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mx-auto mt-3 max-w-lg text-sm text-neutral-600 dark:text-neutral-400"
          >
            Create a free account to open your dashboard, run demo deploys end-to-end, then point DeployMate at your
            own API when you are ready to go live.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="mt-8 flex flex-wrap justify-center gap-3"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <LinkButton to="/signup" className="!px-8 !py-3">
                Create account
              </LinkButton>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <LinkButton to="/login" variant="secondary" className="!px-8 !py-3">
                Sign in
              </LinkButton>
            </motion.div>
          </motion.div>
        </motion.section>
      </main>

      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative z-[40] border-t border-cream-200/60 bg-cream-50/75 py-6 text-center text-xs text-neutral-500 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/65 dark:text-neutral-500"
      >
        © {new Date().getFullYear()} DeployMate · One-click deployment platform for modern teams.
      </motion.footer>
    </div>
  );
}
