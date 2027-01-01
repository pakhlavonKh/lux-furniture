// src/lib/shots.ts — studio pictures of the catalogue. Every model is shot from its real dimensions,
// in the same light and in the five decors, so pictures of different models share one scale: the page
// only has to say how many pixels a millimetre takes.
import manifest from "@/data/shots.json";
import type { DecorId } from "@/lib/decor";
import type { ProductData } from "@/lib/api";

/** front: as it stands; open: with the doors open; side: turned to show the depth. */
export type ShotView = "front" | "open" | "side";

export interface Shot {
  id: string;
  /** Dimensions of the piece in the picture, mm. */
  width: number;
  depth: number;
  height: number;
  /** The top of what stands on the piece (a screen on a desk), when it is higher than the piece. */
  top: number;
  /** The middle can be stretched: other widths of the same model use the same picture. */
  stretches: boolean;
  opens: boolean;
  /**
   * The shop's catalogue has no drawing of this series: the picture is built from the type and the
   * dimensions, details of the shape may differ.
   */
  approximate: boolean;
}

/** Edges of the picture in mm. x starts at the left side of the piece, y at its front foot. */
export interface ShotFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The last column: sizes that use this picture and, for cabinets of one size with different fillings,
    the articles it belongs to. */
type Row = [width: number, depth: number, height: number, top: number, flags: number, sizes: string[]];
const products = manifest as unknown as Record<string, { id: number; shots: Row[] }>;

/** Changes when the pictures are shot again: browsers keep the old ones for a month. */
const VERSION = 2;
const STRETCHES = 1;
const OPENS = 2;
const APPROXIMATE = 4;

const toShot = (id: number, row: Row, index: number): Shot => ({
  id: `${id}-${index + 1}`,
  width: row[0],
  depth: row[1],
  height: row[2],
  top: Math.max(row[2], row[3]),
  stretches: Boolean(row[4] & STRETCHES),
  opens: Boolean(row[4] & OPENS),
  approximate: Boolean(row[4] & APPROXIMATE),
});

/** The picture of a model in the given size ("1600*900*750"); the first one when the size is new.
 *  The article tells apart the versions of one size: with a door, with a niche, with shelves. */
export function shotOf(slug: string, size?: string, sku?: string): Shot | undefined {
  const entry = products[slug];
  if (!entry) return undefined;
  const find = (key?: string) => (key ? entry.shots.findIndex((row) => row[5].includes(key)) : -1);
  const version = find(sku);
  const index = Math.max(0, version >= 0 ? version : find(size));
  return toShot(entry.id, entry.shots[index], index);
}

export const shotUrl = (shot: Shot, decor: DecorId, view: ShotView = "front") =>
  `${import.meta.env.BASE_URL}shots/${shot.id}-${decor}${view === "front" ? "" : `-${view}`}.webp?v=${VERSION}`;

/** The turned view up to 2.7 times as fine: for large pictures and fine screens. */
export const shotUrlLarge = (shot: Shot, decor: DecorId) =>
  `${import.meta.env.BASE_URL}shots/${shot.id}-${decor}-large.webp?v=${VERSION}`;

/** Both files of the turned view for `srcset`: the browser takes the one its screen needs. */
export function shotSources(shot: Shot, decor: DecorId, width: number) {
  const { width: wide } = shotFrame(shot, "side");
  // The camera of the pictures, px per millimetre: see the sizes of the files.
  const across = shot.width * 0.85 + shot.depth * 0.53 + 140;
  const up = shot.height * 0.956 + (shot.depth * 0.85 + shot.width * 0.53) * 0.29 + 110;
  const small = Math.min(0.34, 1050 / across);
  const large = Math.min(0.92, 1180 / across, 1120 / up);
  return {
    src: shotUrl(shot, decor, "side"),
    srcSet: `${shotUrl(shot, decor, "side")} ${Math.round(wide * small)}w, ${shotUrlLarge(shot, decor)} ${Math.round(wide * large)}w`,
    sizes: `${Math.round(width)}px`,
  };
}

const RAD = Math.PI / 180;
const CAMERA: Record<ShotView, { pitch: number; yaw: number; left: number; top: number; right: number; bottom: number }> = {
  front: { pitch: 11, yaw: 0, left: 70, top: 26, right: 70, bottom: 80 },
  open: { pitch: 11, yaw: 0, left: 150, top: 26, right: 150, bottom: 170 },
  side: { pitch: 17, yaw: 32, left: 60, top: 30, right: 80, bottom: 80 },
};

/** The piece as the camera sees it: how much of the picture it takes, without the margins. */
export function shotBounds(shot: Shot, view: ShotView = "front"): ShotFrame {
  const { pitch, yaw } = CAMERA[view];
  const [sinPitch, cosPitch, sinYaw, cosYaw] = [Math.sin(pitch * RAD), Math.cos(pitch * RAD), Math.sin(yaw * RAD), Math.cos(yaw * RAD)];
  const xs: number[] = [];
  const ys: number[] = [];
  for (const x of [0, shot.width]) {
    for (const y of [0, shot.depth]) {
      for (const z of [0, shot.top]) {
        xs.push(x * cosYaw + y * sinYaw);
        ys.push((y * cosYaw - x * sinYaw) * sinPitch + z * cosPitch);
      }
    }
  }
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** The whole picture, with the margins that hold the shadow. */
export function shotFrame(shot: Shot, view: ShotView = "front"): ShotFrame {
  const { left, top, right, bottom } = CAMERA[view];
  const piece = shotBounds(shot, view);
  return {
    x: piece.x - left,
    y: piece.y - bottom,
    width: piece.width + left + right,
    height: piece.height + top + bottom,
  };
}

/** Pixels of the file per millimetre: long tables are shot smaller. */
export const shotDensity = (shot: Shot) => Math.min(0.42, 1250 / (shot.width + 140));

export interface Dimensions {
  width: number;
  depth: number;
  height: number;
}

/** "1600*900*750" → millimetres. Round tables have two numbers: the diameter and the height. */
export function parseSize(size?: string): Dimensions | undefined {
  const numbers = (size?.match(/\d+/g) ?? []).map(Number);
  if (numbers.length >= 3) return { width: numbers[0], depth: numbers[1], height: numbers[2] };
  if (numbers.length === 2) return { width: numbers[0], depth: numbers[0], height: numbers[1] };
  return undefined;
}

/**
 * Real dimensions of a model in the given size. Some cabinets are entered in the catalogue with the
 * depth first ("420*2300*700"): the picture knows which side is the front.
 */
export function dimensionsOf(product: Partial<Pick<ProductData, "dimensions">> & { slug: string }, size?: string): Dimensions | undefined {
  const typed = parseSize(size);
  const entry = products[product.slug];
  const row = size ? entry?.shots.find((r) => r[5].includes(size)) : entry?.shots[0];
  if (row && (!typed || (typed.width === row[1] && typed.depth === row[0]))) {
    return { width: row[0], depth: row[1], height: row[2] };
  }
  if (typed) return typed;
  // Dimensions typed in the admin panel are in centimetres.
  const { width, depth, height } = product.dimensions ?? {};
  if (width && height) return { width: width * 10, depth: (depth ?? 0) * 10, height: height * 10 };
  return undefined;
}

/** How far from its size a model can be pulled and still be the same model. */
const LEAST = 0.5;
const MOST = 2;

const within = (wanted: number | undefined, real: number) =>
  wanted ? Math.min(real * MOST, Math.max(real * LEAST, wanted)) : real;

/** Size of the box on the page, mm: the piece seen from the front, slightly from above. One picture
    serves several widths of a model, so the size is always given next to it. */
export function pulledBounds(shot: Shot, width?: number, height?: number) {
  const piece = shotBounds(shot);
  const tall = within(height, shot.height);
  return {
    width: within(width, shot.width),
    height: shotBounds({ ...shot, height: tall, top: shot.top + tall - shot.height }).height,
    piece,
  };
}
