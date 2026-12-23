import { useRef } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';

/**
 * GlareHover — crisp one-shot diagonal specular sweep across cards or buttons on hover.
 * Preserves native flex/grid layout on the root element and respects prefers-reduced-motion.
 */
export function GlareHover({
  children,
  className = '',
  glareColor = '#ffffff',
  glareOpacity = 0.22,
  ...rest
}) {
  const reduced = useReducedMotion();
  const controls = useAnimationControls();
  const busyRef = useRef(false);

  const handlePointerEnter = (e) => {
    if (reduced || e.pointerType === 'touch' || busyRef.current) return;
    busyRef.current = true;
    controls.set({ x: '-135%', opacity: glareOpacity });
    controls
      .start({
        x: '135%',
        opacity: glareOpacity,
        transition: { duration: 0.68, ease: [0.22, 1, 0.36, 1] },
      })
      .finally(() => {
        controls.set({ opacity: 0, x: '-135%' });
        busyRef.current = false;
      });
  };

  return (
    <div
      onPointerEnter={handlePointerEnter}
      className={`relative isolate overflow-hidden ${className}`}
      {...rest}
    >
      {children}
      {!reduced && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
        >
          <motion.span
            initial={{ x: '-135%', opacity: 0 }}
            animate={controls}
            className="absolute inset-y-[-20%] left-0 w-[62%] -skew-x-[24deg]"
            style={{
              backgroundImage: `linear-gradient(90deg, transparent 0%, ${glareColor} 50%, transparent 100%)`,
            }}
          />
        </span>
      )}
    </div>
  );
}

export default GlareHover;
