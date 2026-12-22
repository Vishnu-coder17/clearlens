interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="cl-nav-beam" x1="16" y1="32" x2="50" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#0F172A" />
      <path
        d="M21 15h15.5L45 23.5V45a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V19a4 4 0 0 1 4-4Z"
        stroke="#334155"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect x="14" y="30.5" width="36" height="3.2" rx="1.6" fill="url(#cl-nav-beam)" />
      <circle cx="31" cy="32" r="12.5" stroke="#F8FAFC" strokeWidth="3.2" />
      <path d="M40.5 41.5L48 49" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
