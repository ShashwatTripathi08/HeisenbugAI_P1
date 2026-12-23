import { motion, useReducedMotion } from 'framer-motion';

function parseDurationSeconds(speed) {
  if (typeof speed === 'number' && Number.isFinite(speed)) {
    return Math.max(1, speed);
  }
  const str = String(speed ?? '').trim().toLowerCase();
  if (str.endsWith('ms')) {
    const ms = parseFloat(str);
    return Number.isFinite(ms) ? Math.max(1, ms / 1000) : 5;
  }
  const sec = parseFloat(str);
  return Number.isFinite(sec) ? Math.max(1, sec) : 5;
}

/**
 * StarBorder — orbiting luminous border ring clipped precisely to a 1.5px perimeter.
 * Uses CSS mask-composite exclude so any Tag, radius, padding, or background works natively.
 */
export function StarBorder({
  as: Tag = 'button',
  children,
  className = '',
  color = '#fadbe5',
  speed = '5s',
  style,
  ...rest
}) {
  const reduced = useReducedMotion();
  const duration = parseDurationSeconds(speed);

  return (
    <Tag
      className={`relative isolate overflow-hidden ${className}`}
      style={style}
      {...rest}
    >
      {/* Masked 1.5px border ring hosting the orbiting star beam */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]"
        style={{
          padding: '1.5px',
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          mask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          maskComposite: 'exclude',
        }}
      >
        {/* Subtle static perimeter hairline so the border reads crisply at rest */}
        <span
          className="absolute inset-0 rounded-[inherit]"
          style={{
            backgroundColor: color,
            opacity: 0.22,
          }}
        />
        {!reduced && (
          <motion.span
            className="absolute left-1/2 top-1/2 aspect-square w-[240%] min-w-[260px] -translate-x-1/2 -translate-y-1/2"
            style={{
              backgroundImage: `conic-gradient(from 0deg, transparent 0deg, transparent 58deg, ${color} 88deg, transparent 122deg, transparent 238deg, ${color} 268deg, transparent 302deg, transparent 360deg)`,
            }}
            animate={{ rotate: 360 }}
            transition={{
              duration,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}
      </span>
      {children}
    </Tag>
  );
}

export default StarBorder;
