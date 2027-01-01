// The pictures of the catalogue: every model has them, and they are placed by their real size.
import { readdirSync } from "node:fs";
import manifest from "@/data/shots.json";
import { ROOMS } from "@/data/rooms";
import { loadStaticProducts } from "@/data/staticCatalog";
import { activeVariants } from "@/lib/catalog";
import { DECORS } from "@/lib/decor";
import { dimensionsOf, parseSize, shotBounds, shotFrame, shotOf, shotUrl, shotUrlLarge, type ShotView } from "@/lib/shots";

const products = loadStaticProducts();

describe("studio pictures", () => {
  it("exist for every model, size, decor and view", () => {
    const files = new Set(readdirSync("public/shots"));
    const missing: string[] = [];
    for (const p of products) {
      const sizes = [...new Set(activeVariants(p).map((v) => v.size))];
      for (const size of sizes) {
        const shot = shotOf(p.slug, size);
        if (!shot) {
          missing.push(`${p.slug} ${size}`);
          continue;
        }
        const views: ShotView[] = shot.opens ? ["front", "side", "open"] : ["front", "side"];
        for (const decor of DECORS) {
          for (const view of views) {
            const name = shotUrl(shot, decor.id, view).replace(/^.*\/|\?.*$/g, "");
            if (!files.has(name)) missing.push(name);
          }
          const large = shotUrlLarge(shot, decor.id).replace(/^.*\/|\?.*$/g, "");
          if (!files.has(large)) missing.push(large);
        }
      }
    }
    expect(missing).toEqual([]);
    expect(Object.keys(manifest)).toHaveLength(products.length);
  });

  it("show what is behind the article: cabinets of one size differ by their filling", () => {
    const rift = "shkaf-dlya-dokumentov-na-metal-karkase-rift-145";
    const versions = ["01", "02", "03", "04"].map((v) => shotOf(rift, "420*396*1648", `OFF-RIF-CBD-L16-4239164-${v}`)!.id);
    expect(new Set(versions).size).toBe(4);
    // The same version in the other material looks the same; without an article it is the first one.
    expect(shotOf(rift, "420*396*1648", "OFF-RIF-CBD-M16-4239164-03")!.id).toBe(versions[2]);
    expect(shotOf(rift, "420*396*1648")!.id).toBe(versions[0]);
    // Every article named in the list of pictures is a variant of its product.
    for (const [slug, { shots }] of Object.entries(manifest as unknown as Record<string, { shots: [unknown, unknown, unknown, unknown, unknown, string[]][] }>)) {
      const product = products.find((p) => p.slug === slug)!;
      const known = new Set((product.variants ?? []).flatMap((v) => [v.sku, v.size || ""]));
      for (const row of shots) for (const key of row[5]) expect(known.has(key), `${slug} ${key}`).toBe(true);
    }
  });

  it("know which side of a cabinet is the front", () => {
    expect(parseSize("1600*900*750")).toEqual({ width: 1600, depth: 900, height: 750 });
    expect(parseSize("1200*375")).toEqual({ width: 1200, depth: 1200, height: 375 });
    expect(parseSize("")).toBeUndefined();
    // Entered with the depth first.
    const cabinet = products.find((p) => p.slug === "tumba-dlya-dokumentov-alyum-fasad-genesis-163")!;
    expect(dimensionsOf(cabinet, "420*2300*1405")).toEqual({ width: 2300, depth: 420, height: 1405 });
    // Typed in the admin panel, in centimetres, for a model without a picture.
    expect(dimensionsOf({ slug: "new", dimensions: { width: 160, depth: 80, height: 75 } })).toEqual({
      width: 1600,
      depth: 800,
      height: 750,
    });
  });

  it("stand on the floor in the scale of the page", () => {
    const shot = shotOf("shkaf-dlya-dokumentov-nisha-2-dveri-alto-42", "800*456*1968")!;
    const piece = shotBounds(shot);
    expect(piece).toMatchObject({ x: 0, y: 0, width: 800 });
    expect(piece.height).toBeCloseTo(456 * 0.19081 + 1968 * 0.98163, 0);
    expect(shotFrame(shot)).toMatchObject({ x: -70, y: -80, width: 940 });
    expect(shotBounds(shot, "side").width).toBeGreaterThan(piece.width);
  });

  it("cover the furnished rooms: every piece is a real size of a real model", () => {
    for (const { slug, size } of ROOMS.flatMap((room) => room.pieces)) {
      const product = products.find((p) => p.slug === slug);
      expect(product && activeVariants(product).some((v) => v.size === size), `${slug} ${size}`).toBe(true);
    }
  });
});
