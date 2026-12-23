import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/**
 * SpotlightCard — cursor-following radial glow + optional masked 1px border halo.
 * Tuned to sit seamlessly on cobalt, blush, stone, espresso, and white surfaces.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(32,82,235,0.12)',
  radius = 260,
  borderGlow = true,
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(0);

  const smoothOpacity = useSpring(opacity, { stiffness: 260, damping: 30 });

  const fillBg = useMotionTemplate`radial-gradient(${radius}px circle at ${x}px ${y}px, ${spotlightColor}, transparent 72%)`;
  const borderBg = useMotionTemplate`radial-gradient(${Math.round(radius * 0.85)}px circle at ${x}px ${y}px, ${spotlightColor}, transparent 65%)`;

  const handlePointerMove = (e) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
    opacity.set(1);
  };

  const handlePointerEnter = (e) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
    opacity.set(1);
  };

  const handlePointerLeave = () => {
    opacity.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`relative isolate overflow-hidden ${className}`}
      {...rest}
    >
      {!reduced && (
        <>
          <motion.div
            data-rb-spotlight=""
            aria-hidden="true"
            style={{ backgroundImage: fillBg, opacity: smoothOpacity }}
            className="pointer-events-none absolute inset-0 z-[-1] rounded-[inherit] transition-opacity duration-300"
          />
          {borderGlow && (
            <motion.div
              data-rb-spotlight=""
              aria-hidden="true"
              style={{
                backgroundImage: borderBg,
                opacity: smoothOpacity,
                padding: '1px',
                WebkitMask:
                  'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                WebkitMaskComposite: 'xor',
                mask:
                  'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                maskComposite: 'exclude',
              }}
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
            />
          )}
        </>
      )}
      {children}
    </div>
  );
}

export default SpotlightCard;
