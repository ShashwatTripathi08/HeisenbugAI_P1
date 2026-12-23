import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/**
 * Magnet — subtle spring-damped magnetic pull toward the pointer, clamped to maxShift.
 * Disabled automatically for touch pointers and prefers-reduced-motion.
 */
export function Magnet({
  children,
  className = '',
  strength = 0.18,
  maxShift = 8,
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 280, damping: 22, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 280, damping: 22, mass: 0.35 });

  const clamp = (val, limit) => Math.max(-limit, Math.min(limit, val));

  const handlePointerMove = (e) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set(clamp((e.clientX - cx) * strength, maxShift));
    y.set(clamp((e.clientY - cy) * strength, maxShift));
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (reduced) {
    return (
      <div className={`inline-block ${className}`} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block will-change-transform ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export default Magnet;
