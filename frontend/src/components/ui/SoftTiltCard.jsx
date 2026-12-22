import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export default function SoftTiltCard({ children, className = '' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(20);
  const ga = useMotionValue(0);

  const srx = useSpring(rx, { stiffness: 240, damping: 26 });
  const sry = useSpring(ry, { stiffness: 240, damping: 26 });
  const sga = useSpring(ga, { stiffness: 200, damping: 26 });
  const sheen = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(32,82,235,0.06), transparent 58%)`;

  const onPointerMove = (e) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    ry.set((nx - 0.5) * 3.5);
    rx.set(-(ny - 0.5) * 3);
    gx.set(nx * 100);
    gy.set(ny * 100);
    ga.set(1);
  };

  return (
    <div
      ref={ref}
      style={{ perspective: 900 }}
      onPointerMove={onPointerMove}
      onPointerLeave={() => { rx.set(0); ry.set(0); ga.set(0); }}
    >
      <motion.div style={{ rotateX: srx, rotateY: sry }} className={`relative overflow-hidden ${className}`}>
        <motion.div
          aria-hidden="true"
          style={{ backgroundImage: sheen, opacity: sga }}
          className="pointer-events-none absolute inset-0"
        />
        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    </div>
  );
}
