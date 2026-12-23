import { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * BlurText — progressive blur-to-sharp entrance by words or characters.
 * Respects prefers-reduced-motion and preserves screen-reader text cleanly.
 */
export function BlurText({
  text = '',
  className = '',
  delay = 50,
  animateBy = 'words',
  direction = 'bottom',
  as: Tag = 'span',
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });

  const units = useMemo(() => {
    const safe = String(text ?? '');
    if (animateBy === 'letters' || animateBy === 'chars') {
      return safe.split(/(\s+)/).filter(Boolean);
    }
    return safe.split(/(\s+)/).filter(Boolean);
  }, [text, animateBy]);

  const offset = useMemo(() => {
    switch (direction) {
      case 'top':
        return { x: 0, y: -14 };
      case 'left':
        return { x: -16, y: 0 };
      case 'right':
        return { x: 16, y: 0 };
      case 'bottom':
      default:
        return { x: 0, y: 14 };
    }
  }, [direction]);

  if (reduced) {
    return (
      <Tag className={className} {...rest}>
        {text}
      </Tag>
    );
  }

  let tokenIdx = 0;

  return (
    <Tag ref={ref} className={className} aria-label={String(text ?? '')} {...rest}>
      {units.map((chunk, chunkIdx) => {
        if (/^\s+$/.test(chunk)) {
          return (
            <span key={`sp-${chunkIdx}`} aria-hidden="true">
              {chunk}
            </span>
          );
        }

        if (animateBy === 'letters' || animateBy === 'chars') {
          return (
            <span
              key={`w-${chunkIdx}`}
              aria-hidden="true"
              className="inline-block whitespace-nowrap"
            >
              {Array.from(chunk).map((char, charIdx) => {
                const currentIdx = tokenIdx++;
                const stagger = Math.min(currentIdx * (delay / 1000), 1.4);
                return (
                  <motion.span
                    key={`c-${chunkIdx}-${charIdx}`}
                    initial={{ opacity: 0, filter: 'blur(9px)', x: offset.x, y: offset.y }}
                    animate={
                      inView
                        ? { opacity: 1, filter: 'blur(0px)', x: 0, y: 0 }
                        : { opacity: 0, filter: 'blur(9px)', x: offset.x, y: offset.y }
                    }
                    transition={{
                      duration: 0.55,
                      delay: stagger,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block will-change-[transform,filter,opacity]"
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>
          );
        }

        const currentIdx = tokenIdx++;
        const stagger = Math.min(currentIdx * (delay / 1000), 1.2);
        return (
          <motion.span
            key={`wd-${chunkIdx}`}
            aria-hidden="true"
            initial={{ opacity: 0, filter: 'blur(10px)', x: offset.x, y: offset.y }}
            animate={
              inView
                ? { opacity: 1, filter: 'blur(0px)', x: 0, y: 0 }
                : { opacity: 0, filter: 'blur(10px)', x: offset.x, y: offset.y }
            }
            transition={{
              duration: 0.62,
              delay: stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block will-change-[transform,filter,opacity]"
          >
            {chunk}
          </motion.span>
        );
      })}
    </Tag>
  );
}

export default BlurText;
