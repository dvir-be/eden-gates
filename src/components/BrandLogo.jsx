import { SITE } from '../config/site.js';

export function BrandMark({ className = 'brand-svg' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g>
        <rect x="4" y="4" width="56" height="56" rx="12" fill="#002465" />
        <path
          d="M14 52V18a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v34h-6V20H20v32h-6z"
          fill="#FFFFFF"
        />
      </g>
      <g>
        <rect x="23" y="23" width="18" height="5" rx="1.5" fill="#D5E3FD" />
        <rect x="23" y="31" width="18" height="5" rx="1.5" fill="#D5E3FD" />
        <rect x="23" y="39" width="18" height="5" rx="1.5" fill="#93C5FD" />
      </g>
      <g>
        <path d="M27 49h10l-5-4.5L27 49z" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

export function BrandLogo({ inverted = false }) {
  return (
    <span className="brand-link">
      <BrandMark />
      <span className="brand-text">
        <span
          className="brand-name"
          style={inverted ? { color: '#FFFFFF' } : undefined}
        >
          {SITE.brandName}
        </span>
        <span
          className="brand-sub"
          style={inverted ? { color: '#CBD5E1' } : undefined}
        >
          דלתות מוסך, שערים ומנועים
        </span>
      </span>
    </span>
  );
}
