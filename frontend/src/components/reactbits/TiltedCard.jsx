import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/**
 * TiltedCard — tactile 3D perspective tilt with spring damping and dynamic specular sheen.
 * Respects prefers-reduced-motion and skips tilt on touch interactions.
 */
export function TiltedCard({
  children,
  className = '',
  maxTilt = 6,
  scale = 1.015,
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sc = useMotionValue(1);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const go = useMotionValue(0);

  const springConfig = { stiffness: 250, damping: 24, mass: 0.45 };
  const srx = useSpring(rx, springConfig);
  const sry = useSpring(ry, springConfig);
  const ssc = useSpring(sc, springConfig);
  const sgo = useSpring(go, { stiffness: 220, damping: 28 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.22), transparent 58%)`;

  const handlePointerMove = (e) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    ry.set((nx - 0.5) * 2 * maxTilt);
    rx.set(-(ny - 0.5) * 2 * maxTilt);
    sc.set(scale);
    gx.set(nx * 100);
    gy.set(ny * 100);
    go.set(1);
  };

  const handlePointerLeave = () => {
    rx.set(0);
    ry.set(0);
    sc.set(1);
    go.set(0);
  };

  if (reduced) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1000 }}
      className="h-full"
    >
      <motion.div
        style={{
          rotateX: srx,
          rotateY: sry,
          scale: ssc,
          transformStyle: 'preserve-3d',
        }}
        className={`relative isolate overflow-hidden will-change-transform ${className}`}
        {...rest}
      >
        {children}
        <motion.div
          aria-hidden="true"
          style={{ backgroundImage: glareBg, opacity: sgo }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
        />
      </motion.div>
    </div>
  );
}

export default TiltedCard;
