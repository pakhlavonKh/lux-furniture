// The live room shows the models of the catalogue: each of them must be there, in its real size, and
// keep its panels when it is made to measure.
import { readFileSync } from "node:fs";
import { furnitureTypes } from "@/data/furnitureTypes";
import { loadStaticProducts } from "@/data/staticCatalog";
import { activeVariants } from "@/lib/catalog";
import { shotOf } from "@/lib/shots";
import { buildCabinet, maps, stretch, type Batch, type CabinetParts } from "./model";

const models = JSON.parse(readFileSync("src/assets/live/cabinets.json", "utf8")) as Record<string, CabinetParts>;

/** The outer edges of what is drawn, mm: left, right, bottom, top. */
function edges(batches: Batch[], parts: CabinetParts, width: number, height: number) {
  const [x, z] = maps(parts.s, width, height);
  const box = [Infinity, -Infinity, Infinity, -Infinity];
  for (const batch of batches) {
    for (const write of batch.writers) write(batch.position, batch.uv, x, z);
    for (let i = 0; i < batch.position.length; i += 3) {
      const [px, py] = [batch.position[i] * 1000, batch.position[i + 1] * 1000];
      box[0] = Math.min(box[0], px);
      box[1] = Math.max(box[1], px);
      box[2] = Math.min(box[2], py);
      box[3] = Math.max(box[3], py);
    }
  }
  return box;
}

describe("cabinets of the live room", () => {
  const types = furnitureTypes.filter((type) => type.place?.repeat);
  const shots = loadStaticProducts()
    .filter((p) => types.some((type) => type.subcategories.includes(p.subcategory ?? "")))
    .flatMap((p) => activeVariants(p).flatMap((v) => shotOf(p.slug, v.size, v.sku) ?? []));

  it("are there for every model that can stand at a wall, in its size", () => {
    expect(shots.length).toBeGreaterThan(150);
    for (const shot of shots) {
      const parts = models[shot.id];
      expect(parts, shot.id).toBeDefined();
      expect(Math.abs(parts.s[0] - shot.width), shot.id).toBeLessThanOrEqual(5);
      expect(Math.abs(parts.s[2] - shot.height), shot.id).toBeLessThanOrEqual(5);
    }
  });

  it("fill exactly the size they are made in", () => {
    for (const [id, parts] of Object.entries(models)) {
      const { still } = buildCabinet(id, parts);
      const [w, , h] = parts.s;
      for (const [width, height] of [[w, h], [w + 137, h + 210], [Math.max(300, w - 90), h - 60]]) {
        const [left, right, bottom, top] = edges(still, parts, width, height);
        // the top board stands out a few millimetres at the sides
        expect(Math.abs(left), id).toBeLessThan(6);
        expect(Math.abs(right - width), id).toBeLessThan(6);
        expect(Math.abs(bottom), id).toBeLessThan(1);
        expect(Math.abs(top - height), id).toBeLessThan(6);
      }
    }
  });

  it("have doors on their hinges: two of the same cabinet open to different sides", () => {
    const { moving } = buildCabinet("42-1", models["42-1"]);
    expect(moving).toHaveLength(2);
    expect(moving.map((m) => m.kind)).toEqual(["door", "door"]);
    expect(moving.map((m) => m.side)).toEqual([-1, 1]);
    expect(moving.map((m) => Math.round(m.hinge / 10))).toEqual([0, 80]);
    // chests have drawers
    expect(buildCabinet("273-1", models["273-1"]).moving.every((m) => m.kind === "drawer")).toBe(true);
  });

  it("keep their ends when they get wider", () => {
    const wider = stretch(800, 1000, 60, 60);
    expect([0, 16, 60].map(wider)).toEqual([0, 16, 60]);
    expect(wider(400)).toBe(500);
    expect([740, 784, 800].map(wider)).toEqual([940, 984, 1000]);
  });
});
