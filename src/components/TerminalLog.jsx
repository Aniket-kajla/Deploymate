import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export function TerminalLog({ lines, onCopy }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-inner">
      <div className="flex items-center justify-between border-b border-neutral-800 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-mint-400/90" />
          <span className="ml-2 text-[11px] font-medium text-neutral-500">deploy.log</span>
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="rounded-lg bg-neutral-800 px-2 py-1 text-[11px] font-semibold text-cream-100 hover:bg-neutral-700"
        >
          Copy
        </button>
      </div>
      <div
        ref={ref}
        className="max-h-[420px] overflow-y-auto px-3 py-3 font-mono text-[12px] leading-relaxed text-mint-100/95"
      >
        {lines.length === 0 ? (
          <span className="text-neutral-500">No output yet.</span>
        ) : (
          lines.map((line, i) => (
            <motion.div
              key={`${i}-${line}`}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
            >
              {line}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
