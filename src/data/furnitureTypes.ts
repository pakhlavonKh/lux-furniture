// src/data/furnitureTypes.ts
// Shopper-facing furniture types, one table for the whole site: the tiles of the catalogue, pages of
// products and series. They group the data subcategories (catalogStructure.ts): "Desks" covers office
// and home desks, etc. Every subcategory must belong to exactly one type (unit test). Names:
// `furnitureTypes.*` in locales.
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

/** Colour of the room a type is shown in: its tile, the head of its page, the stage of a product. The
 *  shades are in styles/scene.css, [data-pigment]. */
export type Pigment = "teal" | "rust" | "green" | "ochre" | "clay" | "plum" | "sand" | "sky" | "olive";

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
  pigment: Pigment;
  subcategories: string[];
  place?: PlaceRule;
}

const one = (width: number, known: Pick<PlaceRule, "drawn" | "exact"> = {}): PlaceRule => ({
  repeat: false,
  width,
  noun: "",
  ...known,
});

export const furnitureTypes: FurnitureType[] = [
  { id: "desks", pigment: "teal", subcategories: ["office-desks", "home-desks"], place: one(2200, { exact: true }) },
  { id: "conference-tables", pigment: "green", subcategories: ["office-conference-tables"], place: one(3900) },
  { id: "side-cabinets", pigment: "ochre", subcategories: ["office-side-cabinets", "home-side-cabinets"], place: one(1800) },
  { id: "mobile-pedestals", pigment: "sky", subcategories: ["office-mobile-cabinets"] },
  {
    id: "document-cabinets", pigment: "rust",
    subcategories: ["office-document-cabinets"],
    place: { repeat: true, width: 3350, height: 2100, noun: "wall.cabinets" },
  },
  {
    id: "wardrobes", pigment: "olive",
    subcategories: ["office-wardrobes", "home-wardrobes"],
    place: { repeat: true, width: 2600, height: 2100, noun: "wall.cabinets" },
  },
  { id: "credenzas", pigment: "clay", subcategories: ["office-credenzas"], place: one(2200, { drawn: 1450 }) },
  { id: "coffee-tables", pigment: "plum", subcategories: ["office-coffee-tables"] },
  { id: "sets", pigment: "sand", subcategories: ["office-sets"], place: one(3900, { drawn: 2265 }) },
  { id: "partitions", pigment: "ochre", subcategories: ["office-screens"] },
  { id: "accessories", pigment: "green", subcategories: ["office-accessories", "home-accessories"] },
  { id: "reception", pigment: "clay", subcategories: ["office-reception"], place: one(3000, { drawn: 1420 }) },
  { id: "beds", pigment: "plum", subcategories: ["home-beds"], place: one(2200, { drawn: 2170 }) },
  {
    id: "chests", pigment: "sky",
    subcategories: ["home-chests"],
    place: { repeat: true, width: 2000, height: 1300, noun: "wall.chests" },
  },
  { id: "kitchen", pigment: "olive", subcategories: ["kitchen-document-cabinets"] },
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
