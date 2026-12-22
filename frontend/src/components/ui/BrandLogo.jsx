export default function BrandLogo({ size = 30, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="currentColor" className="text-accent" />
      {/* Subtle corner bracket motif — represents scanned page + clean code */}
      <path
        d="M12.5 11.5H11C9.89543 11.5 9 12.3954 9 13.5V22.5C9 23.6046 9.89543 24.5 11 24.5H12.5"
        stroke="white"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M23.5 11.5H25C26.1046 11.5 27 12.3954 27 13.5V22.5C27 23.6046 26.1046 24.5 25 24.5H23.5"
        stroke="white"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Repaired semicolon → clean dot + crisp check stroke */}
      <circle cx="18" cy="14" r="1.9" fill="white" />
      <path
        d="M15.2 21.4L17.4 23.4L21.3 18.6"
        stroke="#93C5FD"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
