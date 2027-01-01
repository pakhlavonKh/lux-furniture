// src/lib/wall.ts — what fits into a given place. Cabinets are put side by side until the wall is
// full; of tables and beds the widest one that fits is chosen.

export interface WallSize {
  width: number;
  height: number;
}

/** What can be typed, mm. */
export const WALL_LIMITS = { width: [400, 9000], height: [600, 3500] } as const;

export interface WallPiece {
  /** Address of the model and the article of its size: together they go into the request. */
  slug: string;
  sku: string;
  size: string;
  width: number;
  depth: number;
  height: number;
}

export interface WallFit {
  /** Pieces from left to right. */
  row: WallPiece[];
  restWidth: number;
  restHeight: number;
}

/** A longer row does not help to choose a cabinet. */
const MAX_PIECES = 12;

/** The fullest set of widths (repeats allowed); of equally full ones the one with fewer pieces. */
function fillWidth(widths: number[], place: number): number[] {
  const best: Array<number[] | undefined> = new Array(place + 1);
  best[0] = [];
  let filled = 0;
  for (let at = 1; at <= place; at += 1) {
    for (const width of widths) {
      const before = at >= width ? best[at - width] : undefined;
      if (!before || before.length >= MAX_PIECES) continue;
      if (!best[at] || before.length + 1 < best[at]!.length) best[at] = [...before, width];
    }
    if (best[at]) filled = at;
  }
  return best[filled] ?? [];
}

export function fitWall(pieces: WallPiece[], width: number, height: number, repeat: boolean): WallFit {
  const nothing: WallFit = { row: [], restWidth: width, restHeight: height };
  const fitting = pieces.filter((p) => p.width > 0 && p.width <= width && p.height <= height);
  if (fitting.length === 0) return nothing;

  if (!repeat) {
    const widest = fitting.reduce((a, b) => (b.width > a.width || (b.width === a.width && b.height > a.height) ? b : a));
    return { row: [widest], restWidth: width - widest.width, restHeight: height - widest.height };
  }

  // Cabinets of one height make an even row: the tallest that go under the ceiling.
  const top = Math.max(...fitting.map((p) => p.height));
  const models = fitting.filter((p) => p.height === top);
  const widths = [...new Set(models.map((p) => p.width))].sort((a, b) => b - a);
  const used = new Map<number, number>();
  const row = fillWidth(widths, Math.floor(width))
    .sort((a, b) => b - a)
    .map((w) => {
      // Models of the same size take turns, so the row shows what there is to choose from.
      const same = models.filter((p) => p.width === w);
      const turn = used.get(w) ?? 0;
      used.set(w, turn + 1);
      return same[turn % same.length];
    });
  const taken = row.reduce((sum, p) => sum + p.width, 0);
  return { row, restWidth: width - taken, restHeight: height - top };
}

/** The next model that can stand in the same place. */
export function nextOfSameSize(pieces: WallPiece[], piece: WallPiece): WallPiece {
  const same = pieces.filter((p) => p.width === piece.width && p.height === piece.height);
  const index = same.findIndex((p) => p.slug === piece.slug && p.sku === piece.sku);
  return same.length > 1 ? same[(index + 1) % same.length] : piece;
}

/** A cabinet of the row in the size it is asked for: its own one, or made to measure. */
export interface WallItem {
  piece: WallPiece;
  width: number;
  height: number;
}

/** Wider than that a pair of doors is too heavy, mm. */
const WIDEST_CABINET = 1000;

/** The same wall filled without a gap: as many cabinets as keep close to their usual width, each made
 *  to measure, as high as the place. */
export function exactRow(pieces: WallPiece[], width: number, height: number): WallItem[] {
  const known = pieces.filter((p) => p.width > 0 && p.height > 0);
  if (known.length === 0) return [];
  const low = known.filter((p) => p.height <= height);
  const tall = low.length > 0 ? Math.max(...low.map((p) => p.height)) : Math.min(...known.map((p) => p.height));
  const models = known.filter((p) => p.height === tall);
  const widths = models.map((p) => p.width);
  const usual = Math.max(...widths.filter((w) => w <= WIDEST_CABINET), Math.min(...widths));
  const count = Math.min(MAX_PIECES, Math.max(1, Math.round(width / usual), Math.ceil(width / WIDEST_CABINET)));
  const same = models.filter((p) => p.width === usual);
  return Array.from({ length: count }, (_, i) => ({ piece: same[i % same.length], width: width / count, height }));
}
