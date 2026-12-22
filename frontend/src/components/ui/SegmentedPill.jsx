import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/* Toned-down version of portfolio JellyRadio:
   Clean sliding segmented pill using Framer Motion shared layoutId. */
export default function SegmentedPill({ options, value, onChange, ariaLabel = 'Options', className = '' }) {
  const uid = useId();
  const reduced = useReducedMotion();
  const transition = reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center rounded-xl border border-line bg-muted p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
              active ? 'text-ink' : 'text-ink-2 hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`${uid}-active`}
                transition={transition}
                className="absolute inset-0 rounded-lg border border-line/80 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
