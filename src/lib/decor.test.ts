import { PRIMARY_LAMINATE_SWATCHES } from "@/data/catalogueConfig";
import { decorOfSelection, DECORS, setDecor } from "@/lib/decor";
import { bearing } from "@/lib/fitNumber";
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
  it("make a readable scene", () => {
    for (const decor of DECORS) expect(contrast(decor.scene, decor.ink), decor.id).toBeGreaterThanOrEqual(4.5);
  });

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

  it("recolour the page", () => {
    setDecor("aw");
    expect(document.documentElement.dataset.decor).toBe("aw");
    setDecor("wo");
    expect(document.documentElement.dataset.decor).toBe("wo");
  });
});

describe("number as wide as the furniture", () => {
  it("knows the empty space around each digit at any width", () => {
    expect(bearing("1", "left", 50)).toBe(0);
    expect(bearing("1", "left", 75)).toBeCloseTo(0.0155, 4);
    expect(bearing("0", "right", 200)).toBeCloseTo(0.14, 4);
  });
});
