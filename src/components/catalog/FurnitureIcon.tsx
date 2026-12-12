// src/components/catalog/FurnitureIcon.tsx
// Line drawings of furniture types. Used where there is no photo: category cards
// without a picture and product placeholders (a drawing of a desk says "this is a
// desk" without pretending to be a photo of the product).
import type { ReactNode } from "react";
import type { FurnitureTypeId } from "@/data/furnitureTypes";

const PATHS: Record<FurnitureTypeId | "all", ReactNode> = {
  all: (
    <>
      <rect x="26" y="12" width="20" height="20" rx="3" />
      <rect x="50" y="12" width="20" height="20" rx="3" />
      <rect x="26" y="38" width="20" height="20" rx="3" />
      <rect x="50" y="38" width="20" height="20" rx="3" />
    </>
  ),
  desks: (
    <>
      <rect x="10" y="22" width="76" height="5" rx="1.5" />
      <path d="M15 27v35M81 27v35" />
      <rect x="57" y="27" width="20" height="26" rx="1" />
      <path d="M57 35.5h20M57 44h20M65 31.2h4M65 39.7h4M65 48.5h4" />
    </>
  ),
  "conference-tables": (
    <>
      <path d="M22 30V19h12v11M42 30V19h12v11M62 30V19h12v11" />
      <rect x="8" y="30" width="80" height="5" rx="2.5" />
      <path d="M26 35v27M70 35v27M19 62h14M63 62h14" />
    </>
  ),
  "coffee-tables": (
    <>
      <rect x="14" y="38" width="68" height="5" rx="1.5" />
      <path d="M20 43v19M76 43v19M20 54h56" />
    </>
  ),
  "side-cabinets": (
    <>
      <rect x="22" y="28" width="52" height="30" rx="1.5" />
      <path d="M48 28v30M44 40v6M52 40v6M26 58v4M70 58v4" />
    </>
  ),
  "mobile-pedestals": (
    <>
      <rect x="32" y="16" width="32" height="40" rx="1.5" />
      <path d="M32 29h32M32 42h32M44 22.5h8M44 35.5h8M44 49h8" />
      <circle cx="37" cy="59" r="3" />
      <circle cx="59" cy="59" r="3" />
    </>
  ),
  "document-cabinets": (
    <>
      <rect x="30" y="6" width="36" height="54" rx="1.5" />
      <path d="M48 6v54M30 33h36M33 15h12M51 15h12M33 24h12M51 24h12M45 42v6M51 42v6M33 60v2M63 60v2" />
    </>
  ),
  wardrobes: (
    <>
      <rect x="28" y="6" width="40" height="54" rx="1.5" />
      <path d="M48 6v54M28 12h40M44.5 30v8M51.5 30v8M31 60v2M65 60v2" />
    </>
  ),
  credenzas: (
    <>
      <rect x="10" y="30" width="76" height="28" rx="1.5" />
      <path d="M32 30v28M64 30v28M32 44h32M28 41v6M68 41v6M14 58v4M82 58v4" />
    </>
  ),
  sets: (
    <>
      <rect x="6" y="34" width="44" height="4" rx="1" />
      <path d="M10 38v24M46 38v24" />
      <path d="M56 46h15M69 46V28M64 46v11M57 62l7-5 7 5" />
      <rect x="78" y="18" width="12" height="44" rx="1" />
      <path d="M78 40h12" />
    </>
  ),
  partitions: (
    <>
      <rect x="24" y="18" width="48" height="17" rx="3" />
      <path d="M36 35v5M60 35v5" />
      <rect x="10" y="40" width="76" height="4" rx="1" />
      <path d="M16 44v18M80 44v18" />
    </>
  ),
  accessories: (
    <>
      <path d="M34 40h28l-3 22H37z" />
      <path d="M48 40V20" />
      <path d="M48 31c-6-1-11-5-12-12 7 0 11 4 12 12zM48 27c5-1 9-5 10-11-6 0-9 4-10 11z" />
    </>
  ),
  reception: (
    <>
      <path d="M6 30h60M8 30v32h56V30M14 41h44" />
      <path d="M64 42h24v20M62 42h28" />
      <rect x="70" y="28" width="12" height="9" rx="1" />
      <path d="M76 37v5" />
    </>
  ),
  beds: (
    <>
      <rect x="10" y="22" width="6" height="40" rx="1.5" />
      <path d="M16 40v-4c0-2 1-3 3-3h64c2 0 3 1 3 3v4" />
      <rect x="16" y="40" width="70" height="10" rx="2" />
      <rect x="20" y="27" width="16" height="6" rx="3" />
      <path d="M82 50v12" />
    </>
  ),
  chests: (
    <>
      <rect x="22" y="20" width="52" height="38" rx="1.5" />
      <path d="M22 32.5h52M22 45h52M44 26h8M44 38.7h8M44 51.5h8M26 58v4M70 58v4" />
    </>
  ),
  kitchen: (
    <>
      <rect x="12" y="8" width="72" height="16" rx="1.5" />
      <path d="M36 8v16M60 8v16M74 36v-6h4" />
      <path d="M10 36h76" />
      <rect x="12" y="36" width="72" height="24" rx="1" />
      <path d="M36 36v24M60 36v24M32 42v5M40 42v5M56 42v5M64 42v5" />
    </>
  ),
};

interface FurnitureIconProps {
  type: FurnitureTypeId | "all";
  className?: string;
}

export function FurnitureIcon({ type, className }: FurnitureIconProps) {
  return (
    <svg
      viewBox="0 0 96 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[type] ?? PATHS.all}
    </svg>
  );
}
