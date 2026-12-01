// src/data/furnitureTypes.ts
// Shopper-facing furniture types: the catalog menu and the catalog page group the
// data subcategories (catalogStructure.ts) into these. "Desks" covers office and
// home desks, etc. Every subcategory must belong to exactly one type (unit test).
import accessories from "@/assets/types/accessories.webp";
import coffeeTables from "@/assets/types/coffee-tables.webp";
import conferenceTables from "@/assets/types/conference-tables.webp";
import credenzas from "@/assets/types/credenzas.webp";
import desks from "@/assets/types/desks.webp";
import documentCabinets from "@/assets/types/document-cabinets.webp";
import mobilePedestals from "@/assets/types/mobile-pedestals.webp";
import partitions from "@/assets/types/partitions.webp";
import sets from "@/assets/types/sets.webp";
import sideCabinets from "@/assets/types/side-cabinets.webp";
import wardrobes from "@/assets/types/wardrobes.webp";

export type FurnitureTypeId =
  | "desks"
  | "conference-tables"
  | "side-cabinets"
  | "mobile-pedestals"
  | "document-cabinets"
  | "wardrobes"
  | "credenzas"
  | "coffee-tables"
  | "sets"
  | "partitions"
  | "accessories"
  | "reception"
  | "beds"
  | "chests"
  | "kitchen";

export interface FurnitureType {
  id: FurnitureTypeId;
  subcategories: string[];
  /** Representative photo of the type (a real photo of one of the series); none → line icon. */
  image?: string;
}

export const furnitureTypes: FurnitureType[] = [
  { id: "desks", subcategories: ["office-desks", "home-desks"], image: desks },
  { id: "conference-tables", subcategories: ["office-conference-tables"], image: conferenceTables },
  { id: "side-cabinets", subcategories: ["office-side-cabinets", "home-side-cabinets"], image: sideCabinets },
  { id: "mobile-pedestals", subcategories: ["office-mobile-cabinets"], image: mobilePedestals },
  { id: "document-cabinets", subcategories: ["office-document-cabinets"], image: documentCabinets },
  { id: "wardrobes", subcategories: ["office-wardrobes", "home-wardrobes"], image: wardrobes },
  { id: "credenzas", subcategories: ["office-credenzas"], image: credenzas },
  { id: "coffee-tables", subcategories: ["office-coffee-tables"], image: coffeeTables },
  { id: "sets", subcategories: ["office-sets"], image: sets },
  { id: "partitions", subcategories: ["office-screens"], image: partitions },
  { id: "accessories", subcategories: ["office-accessories", "home-accessories"], image: accessories },
  { id: "reception", subcategories: ["office-reception"] },
  { id: "beds", subcategories: ["home-beds"] },
  { id: "chests", subcategories: ["home-chests"] },
  { id: "kitchen", subcategories: ["kitchen-document-cabinets"] },
];

export const typeById = (id?: string | null) => furnitureTypes.find((t) => t.id === id);

export const typeOfSubcategory = (subcategory?: string | null) =>
  furnitureTypes.find((t) => subcategory && t.subcategories.includes(subcategory));
