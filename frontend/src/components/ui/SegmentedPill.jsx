import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function SegmentedPill({ options, value, onChange, ariaLabel = 'Options', className = '' }) {
  const uid = useId();
  const reduced = useReducedMotion();
  const transition = reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center rounded-xl border border-hairline bg-stone-soft p-1 ${className}`}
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
            className={`relative rounded-[9px] px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
              active ? 'text-white' : 'text-espresso-muted hover:text-espresso'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`${uid}-active`}
                transition={transition}
                className="absolute inset-0 rounded-[9px] bg-cobalt"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
