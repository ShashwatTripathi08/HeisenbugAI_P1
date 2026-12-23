import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const PALETTES = {
  cobalt: {
    arcPrimary: '#fadbe5',
    arcSecondary: '#ffffff',
    contourA: '#fadbe5',
    contourB: '#ffffff',
    bloomTop: 'rgba(250, 219, 229, 0.16)',
    bloomBottom: 'rgba(13, 33, 108, 0.28)',
    grainOpacity: 0.06,
  },
  espresso: {
    arcPrimary: '#fadbe5',
    arcSecondary: '#e7e7e2',
    contourA: '#fadbe5',
    contourB: '#e7e7e2',
    bloomTop: 'rgba(250, 219, 229, 0.11)',
    bloomBottom: 'rgba(32, 82, 235, 0.14)',
    grainOpacity: 0.055,
  },
  blush: {
    arcPrimary: '#2052eb',
    arcSecondary: '#262320',
    contourA: '#2052eb',
    contourB: '#262320',
    bloomTop: 'rgba(255, 255, 255, 0.35)',
    bloomBottom: 'rgba(32, 82, 235, 0.08)',
    grainOpacity: 0.04,
  },
  stone: {
    arcPrimary: '#2052eb',
    arcSecondary: '#262320',
    contourA: '#2052eb',
    contourB: '#262320',
    bloomTop: 'rgba(255, 255, 255, 0.4)',
    bloomBottom: 'rgba(38, 35, 32, 0.05)',
    grainOpacity: 0.045,
  },
};

const CONTOUR_PATHS = [
  'M -80 540 C 160 470, 340 610, 620 500 C 890 390, 1140 240, 1520 300',
  'M -90 585 C 180 510, 370 655, 650 540 C 920 428, 1165 280, 1530 345',
  'M -100 632 C 200 552, 395 700, 680 582 C 955 468, 1190 322, 1540 392',
  'M -110 680 C 225 596, 420 742, 710 624 C 985 510, 1215 368, 1550 442',
  'M -60 155 C 210 215, 420 40, 720 120 C 980 188, 1190 70, 1510 115',
  'M -60 198 C 220 262, 445 86, 742 164 C 1005 232, 1215 118, 1520 162',
  'M -60 242 C 235 308, 465 132, 764 210 C 1030 276, 1240 164, 1530 210',
];

/**
 * HeroTexture — organic editorial vector texture for hero bands.
 * Combines flowing topographic contours, delicate radial architectural arcs,
 * soft asymmetric tonal blooms, and fine cotton-paper grain (zero grids/meshes).
 */
export function HeroTexture({
  className = '',
  variant = 'cobalt',
  intensity = 1,
  animated = true,
  ...rest
}) {
  const uid = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const shouldAnimate = animated && !reduced;
  const p = PALETTES[variant] || PALETTES.cobalt;
  const alpha = (base) => Math.max(0, Math.min(1, base * intensity));

  const grainFilterId = `hb-paper-grain-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      {...rest}
    >
      {/* Subtle asymmetric atmospheric bloom for depth without neon glow */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 68% 62% at 84% 16%, ${p.bloomTop}, transparent 68%), radial-gradient(ellipse 58% 60% at 10% 92%, ${p.bloomBottom}, transparent 66%)`,
        }}
      />

      {/* Architectural arcs + flowing topographic contour ribbons */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 760"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top-right radial architectural arcs */}
        <motion.g
          animate={
            shouldAnimate
              ? { rotate: [0, 2.2, 0], scale: [1, 1.015, 1] }
              : undefined
          }
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '1260px 80px', transformBox: 'view-box' }}
        >
          <circle
            cx="1260"
            cy="80"
            r="290"
            stroke={p.arcPrimary}
            strokeOpacity={alpha(0.11)}
            strokeWidth="1.1"
          />
          <circle
            cx="1260"
            cy="80"
            r="430"
            stroke={p.arcSecondary}
            strokeOpacity={alpha(0.08)}
            strokeWidth="1"
          />
          <circle
            cx="1260"
            cy="80"
            r="585"
            stroke={p.arcPrimary}
            strokeOpacity={alpha(0.065)}
            strokeWidth="1"
            strokeDasharray="6 14"
          />
          <circle
            cx="1260"
            cy="80"
            r="760"
            stroke={p.arcSecondary}
            strokeOpacity={alpha(0.045)}
            strokeWidth="1"
          />
        </motion.g>

        {/* Bottom-left sweeping editorial arc pair */}
        <motion.g
          animate={
            shouldAnimate
              ? { rotate: [0, -1.8, 0] }
              : undefined
          }
          transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '120px 820px', transformBox: 'view-box' }}
        >
          <circle
            cx="120"
            cy="820"
            r="380"
            stroke={p.arcSecondary}
            strokeOpacity={alpha(0.075)}
            strokeWidth="1"
          />
          <circle
            cx="120"
            cy="820"
            r="540"
            stroke={p.arcPrimary}
            strokeOpacity={alpha(0.06)}
            strokeWidth="1"
          />
        </motion.g>

        {/* Flowing topographic contours — lower ribbon */}
        <motion.g
          animate={
            shouldAnimate
              ? { y: [0, -10, 0] }
              : undefined
          }
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        >
          {CONTOUR_PATHS.slice(0, 4).map((d, idx) => (
            <path
              key={`low-${idx}`}
              d={d}
              stroke={idx % 2 === 0 ? p.contourA : p.contourB}
              strokeOpacity={alpha(0.095 - idx * 0.015)}
              strokeWidth={idx === 0 ? 1.25 : 0.95}
              strokeLinecap="round"
            />
          ))}
        </motion.g>

        {/* Flowing topographic contours — upper whisper ribbon */}
        <motion.g
          animate={
            shouldAnimate
              ? { y: [0, 8, 0] }
              : undefined
          }
          transition={{ duration: 21, repeat: Infinity, ease: 'easeInOut' }}
        >
          {CONTOUR_PATHS.slice(4).map((d, idx) => (
            <path
              key={`up-${idx}`}
              d={d}
              stroke={idx % 2 === 0 ? p.contourB : p.contourA}
              strokeOpacity={alpha(0.075 - idx * 0.014)}
              strokeWidth={0.95}
              strokeLinecap="round"
            />
          ))}
        </motion.g>

        {/* Cotton-paper grain filter layer */}
        <defs>
          <filter
            id={grainFilterId}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="saturate"
              values="0"
              in="noise"
              result="monoNoise"
            />
          </filter>
        </defs>
        <rect
          width="1440"
          height="760"
          filter={`url(#${grainFilterId})`}
          opacity={alpha(p.grainOpacity)}
          style={{ mixBlendMode: 'soft-light' }}
        />
      </svg>
    </div>
  );
}

export default HeroTexture;
