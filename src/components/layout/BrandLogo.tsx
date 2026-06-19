"use client";

import Image from "next/image";
import Link from "next/link";
import { images } from "@/lib/images";
import { useSiteBranding } from "@/context/site-branding-context";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  showTagline?: boolean;
  inverted?: boolean;
  className?: string;
}

const logoSizeClasses = {
  sm: "h-9 w-auto sm:h-10",
  md: "h-10 w-auto sm:h-12",
  lg: "h-14 w-auto sm:h-16",
};

const nameSizeClasses = {
  sm: "text-sm sm:text-base",
  md: "text-base sm:text-lg",
  lg: "text-lg sm:text-xl",
};

export function BrandLogo({
  href = "/",
  size = "md",
  showName = false,
  showTagline = false,
  inverted = false,
  className = "",
}: BrandLogoProps) {
  const { siteName, tagline } = useSiteBranding();

  const inner = (
    <>
      <Image
        src={images.brand.logo}
        alt={`${siteName} logo`}
        width={200}
        height={80}
        className={`shrink-0 object-contain object-left ${logoSizeClasses[size]} ${className}`}
        priority
        unoptimized
      />
      {showName && (
        <div className="min-w-0 leading-tight">
          <span
            className={`block font-display font-bold tracking-wide uppercase ${nameSizeClasses[size]} ${
              inverted ? "text-white" : "text-foreground"
            }`}
          >
            {siteName}
          </span>
          {showTagline && (
            <span className="mt-0.5 hidden text-[9px] font-bold tracking-[0.18em] text-brand uppercase sm:block sm:text-[10px]">
              {tagline}
            </span>
          )}
        </div>
      )}
    </>
  );

  const wrapClass = showName
    ? "inline-flex min-w-0 items-center gap-2.5 sm:gap-3"
    : "inline-flex shrink-0 items-center";

  if (!href) {
    return <div className={wrapClass}>{inner}</div>;
  }

  return (
    <Link href={href} className={`${wrapClass} transition-opacity hover:opacity-90`}>
      {inner}
    </Link>
  );
}
