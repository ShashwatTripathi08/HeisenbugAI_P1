export default function BrandLogo({ tone = 'light', size = 24, showWord = true }) {
  const stroke = tone === 'light' ? '#ffffff' : tone === 'cobalt' ? '#2052eb' : '#262320';
  const wordColor = tone === 'light' ? 'text-white' : tone === 'cobalt' ? 'text-cobalt' : 'text-espresso';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g transform="rotate(45 14 14)" stroke={stroke} strokeWidth="2.1" strokeLinecap="round">
          <path d="M9.5 6.5V21.5" />
          <path d="M14 5.5V22.5" />
          <path d="M18.5 6.5V21.5" />
          <path d="M6.5 9.5H21.5" />
          <path d="M5.5 14H22.5" />
          <path d="M6.5 18.5H21.5" />
        </g>
      </svg>
      {showWord && (
        <span className={`font-display text-[20px] font-semibold tracking-[-0.045em] leading-none ${wordColor}`}>
          heisenbug
        </span>
      )}
    </span>
  );
}
