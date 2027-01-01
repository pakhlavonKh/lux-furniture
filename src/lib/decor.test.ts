import { readFileSync } from "node:fs";
import { PRIMARY_LAMINATE_SWATCHES } from "@/data/catalogueConfig";
import { furnitureTypes } from "@/data/furnitureTypes";
import { decorOfSelection, DECORS } from "@/lib/decor";
import { cleanSelection } from "@/lib/productConfig";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe("decors", () => {
  it("are made of the shop's laminates and are recognised in an order", () => {
    const known = PRIMARY_LAMINATE_SWATCHES.map((s) => s.id);
    for (const decor of DECORS) {
      const { primary, secondary } = decor.selection;
      expect([primary, secondary].filter(Boolean).every((id) => known.includes(id!))).toBe(true);
      expect(decorOfSelection(cleanSelection({ ...decor.selection, width: "1234" }))?.id).toBe(decor.id);
    }
    expect(decorOfSelection({ colorMode: "custom", customColor: "Walnut" })).toBeUndefined();
    expect(decorOfSelection({ colorMode: "single", primary: "white-platinum" })).toBeUndefined();
  });
});

describe("colours of the rooms", () => {
  const css = readFileSync("src/styles/scene.css", "utf8");
  const shade = (pigment: string, name: string) => {
    // Teal is the one written without its name: it is used when a type has no colour yet.
    const selector = pigment === "teal" ? "[data-pigment] {" : `[data-pigment="${pigment}"] {`;
    const block = css.slice(css.indexOf(selector), css.indexOf("}", css.indexOf(selector)));
    return block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))?.[1] ?? "";
  };

  it("leave the text on them readable", () => {
    for (const { pigment } of furnitureTypes) {
      expect(contrast(shade(pigment, "wall"), "#ffffff"), pigment).toBeGreaterThanOrEqual(4.5);
      expect(contrast(shade(pigment, "tint-floor"), "#14242b"), pigment).toBeGreaterThanOrEqual(4.5);
    }
  });
});
