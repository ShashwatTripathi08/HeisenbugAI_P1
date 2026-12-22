/* Long, sweeping, translucent overlapping waves blending cobalt, blush, stone, and charcoal */
export default function WovenDivider({
  topColor = '#2052eb',
  bottomColor = '#fadbe5',
  accentColor = '#262320',
  variant = 0,
}) {
  const paths = [
    {
      back: 'M0,58 C240,12 460,118 760,64 C1040,14 1260,88 1440,42 L1440,140 L0,140 Z',
      mid: 'M0,34 C310,104 540,16 860,68 C1130,112 1290,34 1440,70 L1440,140 L0,140 Z',
      front: 'M0,84 C260,30 560,112 880,62 C1120,24 1290,94 1440,56 L1440,140 L0,140 Z',
    },
    {
      back: 'M0,44 C290,112 620,10 920,66 C1160,110 1310,36 1440,58 L1440,140 L0,140 Z',
      mid: 'M0,76 C220,18 520,110 810,56 C1080,8 1270,96 1440,44 L1440,140 L0,140 Z',
      front: 'M0,64 C320,108 600,32 900,82 C1140,120 1320,48 1440,74 L1440,140 L0,140 Z',
    },
  ];
  const p = paths[variant % paths.length];

  return (
    <div
      aria-hidden="true"
      className="no-print relative -my-px w-full overflow-hidden leading-none"
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 1440 130"
        preserveAspectRatio="none"
        className="block h-[72px] w-full sm:h-[96px] lg:h-[112px]"
      >
        {/* Translucent charcoal/accent wash for depth & color mixing */}
        <path d={p.back} fill={accentColor} fillOpacity="0.16" />
        {/* Overlapping blush / bottom blend wave */}
        <path d={p.mid} fill={bottomColor} fillOpacity="0.58" />
        {/* Solid sweeping foreground wave sealing cleanly into bottom band */}
        <path d={p.front} fill={bottomColor} fillOpacity="1" />
      </svg>
    </div>
  );
}
