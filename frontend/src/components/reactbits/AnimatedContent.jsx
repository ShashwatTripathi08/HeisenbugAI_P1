import { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * AnimatedContent — crisp GPU-accelerated scroll-in reveal wrapper.
 * Supports vertical/horizontal/directional slide with delay and duration in seconds.
 */
export function AnimatedContent({
  children,
  className = '',
  distance = 24,
  direction = 'vertical',
  delay = 0,
  duration = 0.55,
  scale = 1,
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });

  const initialOffset = useMemo(() => {
    switch (direction) {
      case 'horizontal':
      case 'right':
        return { x: distance, y: 0 };
      case 'left':
        return { x: -distance, y: 0 };
      case 'down':
        return { x: 0, y: -distance };
      case 'vertical':
      case 'up':
      default:
        return { x: 0, y: distance };
    }
  }, [direction, distance]);

  if (reduced) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, x: initialOffset.x, y: initialOffset.y, scale }}
      animate={
        inView
          ? { opacity: 1, x: 0, y: 0, scale: 1 }
          : { opacity: 0, x: initialOffset.x, y: initialOffset.y, scale }
      }
      transition={{
        duration: Math.max(0.1, duration),
        delay: Math.max(0, delay),
        ease: [0.22, 1, 0.36, 1],
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export default AnimatedContent;
