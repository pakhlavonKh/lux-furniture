// src/data/typeSheet.ts — where each type of furniture is on the sheet assets/scene/types.webp.
import type { FurnitureTypeId } from "@/data/furnitureTypes";

/** Place on the sheet: x, y, width, height in px. */
export const PLACES: Record<FurnitureTypeId, [number, number, number, number]> = {
  accessories: [0, 0, 414, 337],
  beds: [426, 0, 549, 466],
  chests: [987, 0, 295, 373],
  "coffee-tables": [1294, 0, 354, 227],
  "conference-tables": [1660, 0, 1014, 364],
  credenzas: [0, 478, 571, 325],
  desks: [583, 478, 534, 323],
  "document-cabinets": [1129, 478, 294, 656],
  kitchen: [1435, 478, 363, 674],
  "mobile-pedestals": [1810, 478, 193, 268],
  partitions: [0, 1164, 414, 424],
  reception: [426, 1164, 655, 453],
  sets: [1093, 1164, 834, 682],
  "side-cabinets": [1939, 1164, 414, 312],
  wardrobes: [2365, 1164, 294, 656],
};
export const SHEET_WIDTH = 2674;
/** Pixels of the sheet per millimetre, and the margins that hold the shadow, mm. */
export const DENSITY = 0.3;
export const SIDE = 90;
export const FOOT = 120;
export const TOP = 26;

/** Width of the piece itself, mm. */
export const typeWidth = (type: FurnitureTypeId) => PLACES[type][2] / DENSITY - 2 * SIDE;
