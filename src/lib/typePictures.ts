// src/lib/typePictures.ts — every type of furniture in a room of its own colour: the tile of the
// catalogue, the head of its page on a computer and on a phone.
import type { FurnitureTypeId } from "@/data/furnitureTypes";

const FILES = import.meta.glob<string>("@/assets/rooms/{type,wide,head}-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

const picture = (kind: "type" | "wide" | "head") => (id: FurnitureTypeId) => FILES[`/src/assets/rooms/${kind}-${id}.webp`];

export const typeTile = picture("type");
export const typeHeadWide = picture("wide");
export const typeHeadPhone = picture("head");
