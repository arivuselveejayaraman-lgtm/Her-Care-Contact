import React from 'react';

interface BrandLogoProps {
  collapsed?: boolean;
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ collapsed = false, showTagline = false }) => {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
        <svg viewBox="0 0 48 48" className="h-7 w-7" fill="none" aria-hidden="true">
          {/* Outer wellness heart */}
          <path
            d="M24 41.5C24 41.5 7 31.2 7 18.8C7 12.6 11.9 8 17.6 8C20.9 8 23.3 9.7 24 11.4C24.7 9.7 27.1 8 30.4 8C36.1 8 41 12.6 41 18.8C41 31.2 24 41.5 24 41.5Z"
            fill="#F7D8E6"
            fillOpacity="0.92"
          />
          {/* Teal female profile & leaf silhouette */}
          <path
            d="M20.5 14.5C23.5 14.5 25.8 16.8 25.8 19.7C25.8 21.8 24.6 23.5 23.4 24.8C22.2 26.1 22.8 28.4 25.2 29.8C21.5 31.8 16.5 29.5 15.8 25.2C15.1 20.9 16.8 14.5 20.5 14.5Z"
            fill="#073B45"
          />
          {/* Mint wellness sprout */}
          <path
            d="M26 35C26 30.5 29.5 26.5 34.5 25.5C33.8 30.8 30.4 34.2 26 35Z"
            fill="#4ADE80"
          />
          <circle cx="29.5" cy="18.5" r="2.2" fill="#073B45" fillOpacity="0.35" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <div className="text-[15px] font-extrabold tracking-wide text-white leading-tight">
            HER-CARE
            <span className="block text-[13px] font-bold text-[#F7D8E6]">CONNECT</span>
          </div>
          {showTagline && (
            <p className="mt-1 text-[11px] leading-snug text-teal-100/80">
              Your Health. Your Knowledge. Your Empowerment.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
