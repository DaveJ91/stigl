"use client";

import { assetPath } from "@/lib/assets";

interface StiglLogoProps {
  className?: string;
}

/**
 * Bad Tölz Lüftlmalerei Floral Crest — Official Stigl Logo & Title Lockup.
 */
export default function StiglLogo({
  className = "h-[54px] sm:h-[62px]",
}: StiglLogoProps) {
  return (
    <img
      src={assetPath("/art/ui/stigl-logo-crest.webp")}
      alt="Stigl"
      className={`w-auto shrink-0 object-contain drop-shadow-[0_1px_1px_rgba(21,59,94,0.12)] group-hover:scale-[1.03] group-active:scale-[0.98] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${className}`}
    />
  );
}
