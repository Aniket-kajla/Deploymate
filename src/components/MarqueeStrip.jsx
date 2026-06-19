const WORDS = [
  'Deploy',
  'Build',
  'Ship',
  'Scale',
  'GitHub',
  'Pipeline',
  'Live logs',
  'Edge',
  'Production',
  'One click',
  'Environments',
  'Status',
  'Team',
  'DeployMate',
];

function WordRow({ id }) {
  return (
    <div className="flex shrink-0 items-center px-8 sm:px-12" aria-hidden={id === 'b' ? true : undefined}>
      {WORDS.map((word, i) => (
        <span key={`${id}-${word}-${i}`} className="flex items-center">
          <span className="whitespace-nowrap font-mono text-sm font-semibold uppercase tracking-[0.2em] text-mint-600 dark:text-mint-400">
            {word}
          </span>
          <span className="px-6 text-mint-400/45 dark:text-mint-500/40 sm:px-10" aria-hidden>
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Full-width single-line marquee; duplicated track for a seamless loop.
 * Animation runs in reverse so motion reads as left → right across the viewport.
 */
export function MarqueeStrip() {
  return (
    <div
      className="relative left-1/2 z-20 my-14 w-screen max-w-[100vw] -translate-x-1/2 overflow-hidden bg-cream-100/40 py-4 dark:bg-neutral-950/40"
      data-cursor-glow-marquee
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-cream-100 to-transparent dark:from-surface-dark sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-cream-100 to-transparent dark:from-surface-dark sm:w-24" />
      <div className="dm-marquee-track">
        <WordRow id="a" />
        <WordRow id="b" />
      </div>
    </div>
  );
}
