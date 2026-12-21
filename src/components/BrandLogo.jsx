import { SITE } from '../config/site.js';

export function BrandMark({ className = 'brand-svg' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M3 32V7l15-4 15 4v25M7 32V11h22v21M7 16h22M7 21h22M7 26h22M3 32h30" />
    </svg>
  );
}

export function BrandLogo() {
  return (
    <span className="brand-inner">
      <BrandMark />
      <span className="brand-text">
        <span className="brand-name">{SITE.brandName}</span>
        <span className="brand-sub">דלתות מוסך, שערים ומנועים</span>
      </span>
    </span>
  );
}
