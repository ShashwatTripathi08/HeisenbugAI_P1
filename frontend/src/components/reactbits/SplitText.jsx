import { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * SplitText — masked character-by-character editorial kinetic reveal.
 * Preserves word wrapping so words never break mid-syllable.
 */
export function SplitText({
  text = '',
  className = '',
  delay = 30,
  as: Tag = 'span',
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });

  const tokens = useMemo(() => String(text ?? '').split(/(\s+)/).filter(Boolean), [text]);

  if (reduced) {
    return (
      <Tag className={className} {...rest}>
        {text}
      </Tag>
    );
  }

  let charIndex = 0;
  const maxTotalDelay = 1.1;

  return (
    <Tag ref={ref} className={className} aria-label={String(text ?? '')} {...rest}>
      {tokens.map((token, tIdx) => {
        if (/^\s+$/.test(token)) {
          return (
            <span key={`sp-${tIdx}`} aria-hidden="true">
              {token}
            </span>
          );
        }

        return (
          <span
            key={`w-${tIdx}`}
            aria-hidden="true"
            className="inline-block whitespace-nowrap"
          >
            {Array.from(token).map((ch, cIdx) => {
              const i = charIndex++;
              const itemDelay = Math.min(i * (delay / 1000), maxTotalDelay);
              return (
                <span
                  key={`c-${tIdx}-${cIdx}`}
                  className="inline-block overflow-hidden align-bottom"
                >
                  <motion.span
                    className="inline-block will-change-[transform,opacity]"
                    initial={{ y: '108%', opacity: 0 }}
                    animate={
                      inView
                        ? { y: '0%', opacity: 1 }
                        : { y: '108%', opacity: 0 }
                    }
                    transition={{
                      duration: 0.52,
                      delay: itemDelay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {ch}
                  </motion.span>
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}

export default SplitText;
