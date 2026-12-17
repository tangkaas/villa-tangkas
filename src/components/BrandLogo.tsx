import React from "react";

interface BrandLogoProps {
  villaName?: string;
  compact?: boolean;
}

export function BrandLogo({
  villaName = "VILLA TANGKAS",
  compact = false,
}: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={compact ? 30 : 36}
        height={compact ? 24 : 28}
        viewBox="0 0 40 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="text-[#EBE4D5] shrink-0"
      >
        <path
          d="M4 23L15 8L22 17L27 11L36 23"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 23H30"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M14 27H26"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="font-serif text-sm sm:text-base tracking-[0.22em] text-[#F2ECE1] uppercase font-medium">
          {villaName}
        </span>
        <span className="text-[9px] tracking-[0.28em] text-[#B7AFA2] uppercase mt-1">
          Private Bali Retreat
        </span>
      </div>
    </div>
  );
}
