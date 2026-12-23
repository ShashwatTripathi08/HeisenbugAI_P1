import { motion, useReducedMotion } from 'framer-motion';

// Exact 6 strokes from BrandLogo.jsx rotated 45° around (14, 14) in weaving order
const WEAVE_STROKES = [
  { d: 'M9.5 6.5V21.5', accent: false, delay: 0.0 },
  { d: 'M6.5 9.5H21.5', accent: false, delay: 0.12 },
  { d: 'M14 5.5V22.5', accent: true, delay: 0.24 },
  { d: 'M5.5 14H22.5', accent: true, delay: 0.36 },
  { d: 'M18.5 6.5V21.5', accent: false, delay: 0.48 },
  { d: 'M6.5 18.5H21.5', accent: false, delay: 0.6 },
];

const TONES = {
  cobalt: {
    base: '#2052eb',
    accent: '#fadbe5',
    ghostOpacity: 0.18,
    label: 'text-espresso',
    sublabel: 'text-espresso-muted',
  },
  light: {
    base: '#ffffff',
    accent: '#fadbe5',
    ghostOpacity: 0.22,
    label: 'text-white',
    sublabel: 'text-white/75',
  },
  blush: {
    base: '#fadbe5',
    accent: '#ffffff',
    ghostOpacity: 0.24,
    label: 'text-white',
    sublabel: 'text-blush/80',
  },
  dark: {
    base: '#262320',
    accent: '#2052eb',
    ghostOpacity: 0.16,
    label: 'text-espresso',
    sublabel: 'text-espresso-muted',
  },
};

/**
 * LogoLoader — animated Heisenbug woven-lattice logo loader using the exact
 * rotated 3x3 lattice geometry from BrandLogo.jsx.
 */
export function LogoLoader({
  size = 44,
  tone = 'cobalt',
  label = '',
  sublabel = '',
  layout = 'stack',
  className = '',
  ...rest
}) {
  const reduced = useReducedMotion();
  const palette = TONES[tone] || TONES.cobalt;
  const isInline = layout === 'inline';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        isInline
          ? 'inline-flex items-center gap-3 text-left'
          : 'inline-flex flex-col items-center justify-center gap-3 text-center'
      } ${className}`}
      {...rest}
    >
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        animate={reduced ? undefined : { scale: [1, 1.045, 1] }}
        transition={{
          duration: 2.1,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="shrink-0 will-change-transform"
      >
        <g transform="rotate(45 14 14)" strokeWidth="2.1" strokeLinecap="round">
          {/* Ghost lattice so the brand mark is unmistakable on every frame */}
          {WEAVE_STROKES.map((stroke, idx) => (
            <path
              key={`ghost-${idx}`}
              d={stroke.d}
              stroke={palette.base}
              strokeOpacity={reduced ? 0.9 : palette.ghostOpacity}
            />
          ))}

          {/* Sequential woven illumination strokes */}
          {!reduced &&
            WEAVE_STROKES.map((stroke, idx) => (
              <motion.path
                key={`anim-${idx}`}
                d={stroke.d}
                stroke={stroke.accent ? palette.accent : palette.base}
                initial={{ pathLength: 0, opacity: 0.25 }}
                animate={{
                  pathLength: [0, 1, 1, 0],
                  opacity: [0.15, 1, 1, 0.15],
                }}
                transition={{
                  duration: 1.85,
                  times: [0, 0.42, 0.68, 1],
                  delay: stroke.delay,
                  repeat: Infinity,
                  repeatDelay: 0.35,
                  ease: [0.4, 0, 0.2, 1],
                }}
              />
            ))}
        </g>
      </motion.svg>

      {(label || sublabel) ? (
        <div className={isInline ? 'min-w-0' : 'max-w-xs'}>
          {label && (
            <p className={`text-sm font-semibold leading-snug tracking-[-0.01em] ${palette.label}`}>
              {label}
            </p>
          )}
          {sublabel && (
            <p className={`mt-0.5 text-xs leading-relaxed ${palette.sublabel}`}>
              {sublabel}
            </p>
          )}
        </div>
      ) : (
        <span className="sr-only">Loading…</span>
      )}
    </div>
  );
}

export default LogoLoader;
