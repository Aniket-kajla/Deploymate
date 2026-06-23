import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';

/** Soft aura diameter (px) */
const SIZE = 280;
const HALF = SIZE / 2;
const INNER = SIZE * 0.55;
const INNER_HALF = INNER / 2;

const INTERACTIVE =
  'a, button, [role="button"], input[type="submit"], input[type="button"], [data-cursor-dim]';

/** Semantic / layout hosts where body copy lives — dim glow so type stays readable (checked after interactive). */
const TEXT_GLOW_HOST =
  'p, h1, h2, h3, h4, h5, h6, li, label, blockquote, figcaption, td, th, dt, dd, pre, time, cite, main, article, section, footer, nav, textarea, [data-cursor-glow-text]';

/** Text-ish inputs (not buttons) */
const TEXT_INPUT =
  'input[type="text"], input[type="email"], input[type="password"], input[type="search"], input[type="url"], input[type="tel"], input[type="number"], input:not([type])';

/** Softer mint over copy so contrast isn’t washed out */
const COPY_GLOW_STRENGTH = 0.38;

function glowStrengthAt(clientX, clientY) {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return 1;
  if (el.closest(INTERACTIVE)) return 0.22;
  if (el.closest('[data-cursor-glow-marquee]')) return COPY_GLOW_STRENGTH;
  if (el.closest(TEXT_GLOW_HOST)) return COPY_GLOW_STRENGTH;
  if (el.closest(TEXT_INPUT)) return COPY_GLOW_STRENGTH;
  return 1;
}

/**
 * Mint cursor aura. Dims over links/buttons (so control rings read clearly) and over text/copy regions
 * (headings, paragraphs, main, sections, marquee, inputs) so words stay legible.
 */
export function CursorGlowLayer({ enabled = true }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const cx = useMotionValue(-9999);
  const cy = useMotionValue(-9999);
  const strength = useMotionValue(1);
  const strengthSmooth = useSpring(strength, { stiffness: 420, damping: 36 });

  const sx = useSpring(cx, { stiffness: 280, damping: 32, mass: 0.28 });
  const sy = useSpring(cy, { stiffness: 280, damping: 32, mass: 0.28 });

  const left = useTransform(sx, (v) => v - HALF);
  const top = useTransform(sy, (v) => v - HALF);
  const innerLeft = useTransform(sx, (v) => v - INNER_HALF);
  const innerTop = useTransform(sy, (v) => v - INNER_HALF);

  const outerOpacity = useTransform(strengthSmooth, (s) => s * (isDark ? 0.65 : 0.95));
  const innerOpacity = useTransform(strengthSmooth, (s) => s * (isDark ? 0.5 : 0.85));

  useEffect(() => {
    if (!enabled) return undefined;

    const onMove = (e) => {
      cx.set(e.clientX);
      cy.set(e.clientY);
      strength.set(glowStrengthAt(e.clientX, e.clientY));
    };

    const onLeave = () => {
      cx.set(-9999);
      cy.set(-9999);
      strength.set(1);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, cx, cy, strength]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[25]" aria-hidden>
      <motion.div
        className="absolute mix-blend-soft-light dark:mix-blend-screen"
        style={{
          width: SIZE,
          height: SIZE,
          left,
          top,
          borderRadius: '50%',
          opacity: outerOpacity,
          background:
            'radial-gradient(circle at center, rgba(128,239,128,0.55) 0%, rgba(0,255,153,0.28) 36%, rgba(74,222,128,0.12) 58%, transparent 74%)',
          filter: 'blur(16px)',
        }}
      />
      <motion.div
        className="absolute mix-blend-soft-light dark:mix-blend-screen"
        style={{
          width: INNER,
          height: INNER,
          left: innerLeft,
          top: innerTop,
          borderRadius: '50%',
          opacity: innerOpacity,
          background:
            'radial-gradient(circle at center, rgba(128,239,128,0.42) 0%, rgba(128,239,128,0.15) 48%, transparent 72%)',
          filter: 'blur(8px)',
        }}
      />
    </div>
  );
}
