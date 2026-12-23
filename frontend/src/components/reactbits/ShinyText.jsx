import { motion, useReducedMotion } from 'framer-motion';

/**
 * ShinyText — dual-layer specular sheen sweep across text.
 * Inherits any text color cleanly (cobalt, blush, espresso, white) without
 * requiring a separate baseColor prop or global keyframes.
 */
export function ShinyText({
  text = '',
  className = '',
  speed = 3.5,
  shineColor = '#ffffff',
  disabled = false,
  ...rest
}) {
  const reduced = useReducedMotion();
  const active = !disabled && !reduced;
  const duration = typeof speed === 'number' ? Math.max(0.8, speed) : parseFloat(speed) || 3.5;

  return (
    <span className={`relative inline-block ${className}`} {...rest}>
      <span>{text}</span>
      {active && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
          style={{
            backgroundImage: `linear-gradient(110deg, transparent 34%, ${shineColor} 50%, transparent 66%)`,
            backgroundSize: '240% 100%',
            backgroundRepeat: 'no-repeat',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            opacity: 0.78,
          }}
          initial={{ backgroundPosition: '150% 0%' }}
          animate={{ backgroundPosition: '-60% 0%' }}
          transition={{
            duration,
            repeat: Infinity,
            repeatDelay: 0.9,
            ease: 'easeInOut',
          }}
        >
          {text}
        </motion.span>
      )}
    </span>
  );
}

export default ShinyText;
