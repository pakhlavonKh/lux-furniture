// src/components/catalog/live/model.ts — a cabinet made of its panels. The numbers come from the same
// drawings as the studio pictures (assets/live/cabinets.json), so what stands in the room is the model
// of the catalogue. Any other size is made the way the factory makes it: panels keep their thickness,
// handles and binders keep their size, the places between them grow.

/** A box: two corners in tenths of a millimetre (x to the right, y into the room, z up), its material,
 *  the axis its grain runs along, and the number of a row of binders it belongs to (0: to none). */
type Box = [number, number, number, number, number, number, string, 0 | 1 | 2, number];
/** A round foot or a knob: centre, two ends, radius, material; 1 when it lies along y. */
type Cylinder = [number, number, number, number, number, string, 0 | 1];
/** Anything else: coordinates, triangles, material; 1 when it is smooth. */
type Shape = [number[], number[], string, 0 | 1];
/** What moves: 0 a door on its hinge (x, y) that opens to this side, 1 a drawer; its boxes, its cylinders. */
type Moving = [0 | 1, number, number, number, number[], number[]];
/** A place one looks deep into: x0, z0, x1, z1 in millimetres, and how deep, in tenths. */
type Niche = [number, number, number, number, number];

export interface CabinetParts {
  /** Width, depth and height of the model, mm. */
  s: [number, number, number];
  b: Box[];
  c: Cylinder[];
  m: Shape[];
  n: Niche[];
  g: Moving[];
}

/** Panels are thinner than that, mm. */
const THICK = 45;
const SIDE = 60;
const FOOT = 62;
const TOP = 32;
/** The sheet of wood in the picture of the texture, mm. */
export const SHEET = [2730.67, 1024] as const;

/** Where a point of the model goes when the distance between its ends changes: the ends keep their shape. */
export function stretch(from: number, to: number, start: number, end: number) {
  const free = Math.max(1, from - start - end);
  return (v: number) => v + (to - from) * Math.min(1, Math.max(0, (v - start) / free));
}

type Map1 = (v: number) => number;
/** Writes one part into the geometry for the given stretch. */
type Writer = (position: Float32Array, uv: Float32Array, x: Map1, z: Map1) => void;

export interface Batch {
  material: string;
  position: Float32Array;
  normal: Float32Array;
  uv: Float32Array;
  index: number[];
  writers: Writer[];
}

export interface MovingPart {
  kind: "door" | "drawer";
  /** mm */
  hinge: number;
  front: number;
  side: number;
  batches: Batch[];
}

/** Corners of a cube, four to a face, and the normal of the face. */
const FACES: [normal: [number, number, number], corners: [number, number, number][]][] = [
  [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]],
  [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]],
  [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]],
  [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]],
  [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]],
  [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]],
];
const MM = 0.001;

/** A number between 0 and 1 that is always the same for the same words: a board keeps its figure. */
function chance(words: string) {
  let h = 2166136261;
  for (let i = 0; i < words.length; i++) h = Math.imul(h ^ words.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

/** Corners and the wood of a box. The axes of the scene: x to the right, y up, z to the viewer. */
function writeBox(position: Float32Array, uv: Float32Array, at: number, lo: number[], hi: number[], grain: number, shift: [number, number]) {
  let p = at * 3;
  let t = at * 2;
  for (const [normal, corners] of FACES) {
    const face = normal.findIndex((n) => n !== 0);
    const [first, second] = [0, 1, 2].filter((a) => a !== face);
    const u = grain === face ? first : grain;
    const v = u === first ? second : first;
    for (const corner of corners) {
      for (let a = 0; a < 3; a++) position[p++] = (corner[a] ? hi[a] : lo[a]) * MM;
      uv[t++] = ((corner[u] ? hi[u] - lo[u] : 0) + shift[0]) / SHEET[0];
      uv[t++] = ((corner[v] ? hi[v] - lo[v] : 0) + shift[1]) / SHEET[1];
    }
  }
}

class Builder {
  private readonly batches = new Map<string, { position: number[]; normal: number[]; uv: number[]; index: number[]; writers: Writer[] }>();

  private of(material: string) {
    let batch = this.batches.get(material);
    if (!batch) this.batches.set(material, (batch = { position: [], normal: [], uv: [], index: [], writers: [] }));
    return batch;
  }

  /** `place` gives the corners of the box in the scene, mm, for a stretch. */
  box(material: string, grain: number, name: string, place: (x: Map1, z: Map1) => [number[], number[]]) {
    const batch = this.of(material);
    const at = batch.position.length / 3;
    for (const [normal, corners] of FACES) {
      const first = batch.position.length / 3;
      for (let i = 0; i < corners.length; i++) {
        batch.position.push(0, 0, 0);
        batch.normal.push(...normal);
        batch.uv.push(0, 0);
      }
      batch.index.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
    const shift: [number, number] = [chance(name) * 1500, chance(`${name}v`) * 560];
    batch.writers.push((position, uv, x, z) => writeBox(position, uv, at, ...place(x, z), grain, shift));
  }

  /** Points that are given one by one, mm, in the axes of the scene. */
  points(material: string, points: number[][], normals: number[][], index: number[], place: (point: number[], x: Map1, z: Map1) => number[]) {
    const batch = this.of(material);
    const at = batch.position.length / 3;
    points.forEach((_, i) => {
      batch.position.push(0, 0, 0);
      batch.normal.push(...normals[i]);
      batch.uv.push(0, 0);
    });
    batch.index.push(...index.map((i) => i + at));
    batch.writers.push((position, uv, x, z) =>
      points.forEach((point, i) => {
        const to = place(point, x, z);
        for (let a = 0; a < 3; a++) position[(at + i) * 3 + a] = to[a] * MM;
        uv[(at + i) * 2] = to[1] / SHEET[0];
        uv[(at + i) * 2 + 1] = to[0] / SHEET[1];
      })
    );
  }

  done(): Batch[] {
    return [...this.batches].map(([material, { position, normal, uv, index, writers }]) => ({
      material,
      position: new Float32Array(position),
      normal: new Float32Array(normal),
      uv: new Float32Array(uv),
      index,
      writers,
    }));
  }
}

const SEGMENTS = 18;

/** `hinge`: where the door it belongs to hangs, mm; the door is measured from there. */
function cylinder(builder: Builder, [cx, cy, a, b, r, material, lies]: Cylinder, hinge?: number) {
  const points: number[][] = [];
  const normals: number[][] = [];
  const index: number[] = [];
  const [x, y, lo, hi, radius] = [cx, cy, a, b, r].map((v) => v / 10);
  // A knob lies along y around its centre, a foot stands between its two ends.
  const ends = lies ? [y - (hi - lo) / 2, y + (hi - lo) / 2] : [lo, hi];
  const middle = (lo + hi) / 2;
  const round = (i: number) => [Math.cos((i / SEGMENTS) * 2 * Math.PI), Math.sin((i / SEGMENTS) * 2 * Math.PI)];
  const at = (c: number, s: number, n: number) => (lies ? [x + c * radius, middle + s * radius, -n] : [x + c * radius, n, -y + s * radius]);
  for (let i = 0; i <= SEGMENTS; i++) {
    const [c, s] = round(i);
    points.push(at(c, s, ends[0]), at(c, s, ends[1]));
    const out = lies ? [c, s, 0] : [c, 0, s];
    normals.push(out, out);
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
  }
  if (lies) {
    const face = points.length;
    for (let i = 0; i < SEGMENTS; i++) {
      const [c, s] = round(i);
      points.push(at(c, s, ends[0]));
      normals.push([0, 0, 1]);
      if (i > 1) index.push(face, face + i - 1, face + i);
    }
  }
  builder.points(material, points, normals, index, ([px, py, pz], fx, fz) => [
    px + fx(x) - x - (hinge === undefined ? 0 : fx(hinge)),
    py + (lies ? fz(middle) - middle : 0),
    pz,
  ]);
}

function shape(builder: Builder, [xyz, triangles, material, smooth]: Shape) {
  const source = Array.from({ length: xyz.length / 3 }, (_, i) => [xyz[i * 3] / 10, xyz[i * 3 + 2] / 10, -xyz[i * 3 + 1] / 10]);
  const points = smooth ? source : triangles.map((i) => source[i]);
  const index = smooth ? triangles : triangles.map((_, i) => i);
  const normals = points.map(() => [0, 0, 0]);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [points[index[i]], points[index[i + 1]], points[index[i + 2]]];
    const [u, v] = [b.map((q, k) => q - a[k]), c.map((q, k) => q - a[k])];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const k of [0, 1, 2]) n.forEach((q, j) => (normals[index[i + k]][j] += q));
  }
  const unit = normals.map((n) => n.map((q) => q / (Math.hypot(...n) || 1)));
  builder.points(material, points, unit, index, ([x, y, z], fx, fz) => [fx(x), fz(y), z]);
}

/** The cabinet as geometry: what stands still and, apart from it, every door and drawer. */
export function buildCabinet(id: string, parts: CabinetParts): { still: Batch[]; moving: MovingPart[] } {
  const owner = new Map<number, number>();
  const ownerOfCylinder = new Map<number, number>();
  parts.g.forEach((g, i) => {
    g[4].forEach((b) => owner.set(b, i));
    g[5].forEach((c) => ownerOfCylinder.set(c, i));
  });
  // Binders stand close to one another: a row of them moves together, with the shelf under it, and ends
  // at the board to the right of it.
  const boards = parts.b.filter((box, i) => !box[8] && !owner.has(i) && box[3] - box[0] <= THICK * 10 && box[5] - box[2] > 2000);
  const rows = new Map<number, { x: number; z: number; board: number }>();
  for (const [x0, , z0, x1, , , , , row] of parts.b) {
    if (!row) continue;
    const was = rows.get(row);
    const next = boards.filter((board) => board[0] >= x1 - 10 && board[2] <= z0 + 10 && board[5] > z0).map((board) => board[0] / 10);
    rows.set(row, {
      x: Math.min(was?.x ?? Infinity, x0 / 10),
      z: Math.min(was?.z ?? Infinity, z0 / 10),
      board: Math.min(...next, parts.s[0]),
    });
  }
  const wide = (i: number) => {
    const xs = parts.g[i][4].flatMap((b) => [parts.b[b][0], parts.b[b][3]]);
    return (Math.max(...xs) - Math.min(...xs)) / 10;
  };
  const still = new Builder();
  const builders = parts.g.map(() => new Builder());

  parts.b.forEach((box, i) => {
    const [x0, y0, z0, x1, y1, z1] = box.slice(0, 6).map((v) => (v as number) / 10);
    const [, , , , , , material, grain, row] = box;
    const g = owner.get(i);
    const metal = material === "steel" || material === "chrome";
    const handle = g !== undefined && metal && x1 - x0 < wide(g) * 0.7;
    const anchor = rows.get(row);
    const ends = (a: number, b: number, map: Map1, rigid: boolean, from = (a + b) / 2) =>
      rigid || b - a <= THICK ? [a + map(from) - from, b + map(from) - from] : [map(a), map(b)];
    (g === undefined ? still : builders[g]).box(material, [0, 2, 1][grain], `${id}/${i}`, (x, z) => {
      const [a, right] = ends(x0, x1, x, handle || Boolean(anchor), anchor?.x);
      // no place for this binder in a narrower cabinet
      const b = anchor && right > x(anchor.board) ? a : right;
      const [c, d] = ends(z0, z1, z, Boolean(anchor), anchor?.z);
      const from = g === undefined ? 0 : x(parts.g[g][1] / 10);
      return [[a - from, c, -y1], [b - from, d, -y0]];
    });
  });
  parts.c.forEach((c, i) => {
    const g = ownerOfCylinder.get(i);
    if (g === undefined) cylinder(still, c);
    else cylinder(builders[g], c, parts.g[g][1] / 10);
  });
  parts.m.forEach((m) => shape(still, m));

  return {
    still: still.done(),
    moving: parts.g.map(([kind, x, y, side], i) => ({
      kind: kind ? "drawer" : "door",
      hinge: x / 10,
      front: y / 10,
      side,
      batches: builders[i].done(),
    })),
  };
}

/** The two maps of a cabinet made in another size, mm. */
export const maps = ([w, , h]: CabinetParts["s"], width: number, height: number) =>
  [stretch(w, width, SIDE, SIDE), stretch(h, height, FOOT, TOP)] as const;
