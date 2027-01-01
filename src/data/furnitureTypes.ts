// src/data/furnitureTypes.ts
// Shopper-facing furniture types, one table for the whole site: the header menu, the bar of the
// catalogue, the home page, series pages and the footer. They group the data
// subcategories (catalogStructure.ts): "Desks" covers office and home desks, etc. Every
// subcategory must belong to exactly one type (unit test). Names: `furnitureTypes.*` in locales.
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

/** How the catalogue tries the type on in a given place (components/catalog/WallTool.tsx). */
export interface PlaceRule {
  /** Side by side along the wall, or one piece. */
  repeat: boolean;
  /** Size of the place shown first, mm. */
  width: number;
  height?: number;
  /** What is known before the models have loaded, so that the page below stays still: how high the
   *  drawing of one piece will be, mm, and whether it takes the whole width. */
  drawn?: number;
  exact?: boolean;
  /** Plural forms of the noun in the locales. */
  noun: string;
}

export interface FurnitureType {
  id: FurnitureTypeId;
  subcategories: string[];
  place?: PlaceRule;
  /** What is said about the sizes of the type: how wide, how long or how tall they are. */
  range?: "width" | "length" | "height" | "maxHeight";
}

const one = (width: number, known: Pick<PlaceRule, "drawn" | "exact"> = {}): PlaceRule => ({
  repeat: false,
  width,
  noun: "",
  ...known,
});

export const furnitureTypes: FurnitureType[] = [
  { id: "desks", subcategories: ["office-desks", "home-desks"], place: one(2200, { exact: true }), range: "width" },
  { id: "conference-tables", subcategories: ["office-conference-tables"], place: one(3900), range: "length" },
  { id: "side-cabinets", subcategories: ["office-side-cabinets", "home-side-cabinets"], place: one(1800), range: "width" },
  { id: "mobile-pedestals", subcategories: ["office-mobile-cabinets"], range: "width" },
  {
    id: "document-cabinets",
    subcategories: ["office-document-cabinets"],
    place: { repeat: true, width: 3350, height: 2100, noun: "wall.cabinets" },
    range: "maxHeight",
  },
  {
    id: "wardrobes",
    subcategories: ["office-wardrobes", "home-wardrobes"],
    place: { repeat: true, width: 2600, height: 2100, noun: "wall.cabinets" },
    range: "maxHeight",
  },
  { id: "credenzas", subcategories: ["office-credenzas"], place: one(2200, { drawn: 1450 }), range: "width" },
  { id: "coffee-tables", subcategories: ["office-coffee-tables"], range: "width" },
  { id: "sets", subcategories: ["office-sets"], place: one(3900, { drawn: 2265 }) },
  { id: "partitions", subcategories: ["office-screens"], range: "width" },
  { id: "accessories", subcategories: ["office-accessories", "home-accessories"] },
  { id: "reception", subcategories: ["office-reception"], place: one(3000, { drawn: 1420 }), range: "length" },
  { id: "beds", subcategories: ["home-beds"], place: one(2200, { drawn: 2170 }), range: "width" },
  {
    id: "chests",
    subcategories: ["home-chests"],
    place: { repeat: true, width: 2000, height: 1300, noun: "wall.chests" },
    range: "height",
  },
  { id: "kitchen", subcategories: ["kitchen-document-cabinets"], range: "maxHeight" },
];

/** Types of the former second table: links with these ids may still be around. */
const FORMER_IDS: Record<string, FurnitureTypeId> = {
  extensions: "side-cabinets",
  pedestals: "mobile-pedestals",
  conference: "conference-tables",
  cabinets: "document-cabinets",
};

export const typeById = (id?: string | null) =>
  id ? furnitureTypes.find((t) => t.id === (FORMER_IDS[id] ?? id)) : undefined;

export const typeOfSubcategory = (subcategory?: string | null) =>
  furnitureTypes.find((t) => subcategory && t.subcategories.includes(subcategory));
