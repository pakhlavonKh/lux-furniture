import { addToCart, readCart, removeFromCart } from "@/lib/cart";
import {
  cleanSelection,
  colorLabel,
  customSizeLabel,
  needsPriceConfirmation,
  orderConfiguration,
  selectionLabel,
  type ProductSelection,
} from "@/lib/productConfig";

const desk = { productId: "p1", slug: "desk", name: "Стол", price: 1000, image: "", variantSku: "SKU-1" };
const white: ProductSelection = { colorMode: "single", primary: "white-platinum" };
const wenge: ProductSelection = { colorMode: "single", primary: "wenge-magic" };

describe("product configuration", () => {
  it("keeps only what belongs to the choice", () => {
    expect(
      cleanSelection({ ...white, secondary: "anthracite", customColor: "x", width: "", note: "  ", junk: 1 })
    ).toEqual(white);
    expect(cleanSelection({ colorMode: "custom", primary: "white-platinum", customColor: " Дуб  Сонома " })).toEqual({
      colorMode: "custom",
      customColor: "Дуб Сонома",
    });
    expect(cleanSelection({ colorMode: "single", primary: "no-such-decor" })).toEqual({ colorMode: "single" });
    for (const junk of [undefined, null, "white", {}, { colorMode: "rainbow" }]) {
      expect(cleanSelection(junk)).toBeUndefined();
    }
  });

  it("names the colour in the language of the page", () => {
    expect(colorLabel(white, "ru")).toBe("Белый платинум (W980)");
    expect(colorLabel(white, "en")).toBe("Platinum White (W980)");
    const two: ProductSelection = { colorMode: "combined", primary: "halifax-oak", secondary: "wenge-magic" };
    expect(colorLabel(two, "ru")).toBe("Комбинированный: Дуб Галифакс (H1180) + Венге Магия (H1137)");
  });

  it("never mixes up the sides of an incomplete size", () => {
    expect(customSizeLabel({ ...white, width: "2400", depth: "1200", height: "760" }, "ru")).toBe("2400 × 1200 × 760 мм");
    expect(customSizeLabel({ ...white, width: "2400", height: "760" }, "ru")).toBe("Ширина (мм): 2400, Высота (мм): 760");
    expect(customSizeLabel(white, "ru")).toBe("");
  });

  it("marks what the manager has to price", () => {
    expect(needsPriceConfirmation(white)).toBe(false);
    expect(needsPriceConfirmation({ ...white, width: "2400" })).toBe(true);
    expect(needsPriceConfirmation({ ...white, note: "левый угол" })).toBe(true);
    expect(needsPriceConfirmation({ colorMode: "custom" })).toBe(true);
    expect(needsPriceConfirmation(undefined)).toBe(false);
  });

  it("goes to the order in Russian together with the raw choice", () => {
    const selection = { ...white, width: "2400", depth: "1200", height: "760", note: "вырез" };
    expect(orderConfiguration(selection)).toEqual({
      color: "Белый платинум (W980)",
      customSize: "2400 × 1200 × 760 мм",
      note: "вырез",
      selection,
    });
    expect(selectionLabel(selection, "ru")).toBe(
      "Белый платинум (W980) · Свой размер: 2400 × 1200 × 760 мм · вырез"
    );
  });
});

describe("cart lines", () => {
  it("keeps two colours of the same desk apart and merges equal ones", () => {
    addToCart({ ...desk, selection: white }, 1);
    addToCart({ ...desk, selection: wenge }, 2);
    // The same choice made in another order of clicks.
    addToCart({ ...desk, selection: { primary: "white-platinum", colorMode: "single", secondary: "anthracite" } }, 3);
    expect(readCart().map((i) => [i.selection?.primary, i.quantity])).toEqual([
      ["white-platinum", 4],
      ["wenge-magic", 2],
    ]);
  });

  it("treats own dimensions and assembly as separate lines too", () => {
    addToCart({ ...desk, selection: white });
    addToCart({ ...desk, selection: { ...white, width: "2400" } });
    addToCart({ ...desk, selection: white, assembly: true });
    expect(new Set(readCart().map((i) => i.id)).size).toBe(3);
  });

  it("survives a reload and removes only the ordered lines", () => {
    addToCart({ ...desk, selection: { ...white, width: "2400", note: "левый" } });
    addToCart({ ...desk, variantSku: "SKU-2" });
    const saved = localStorage.getItem("cart")!;
    localStorage.setItem("cart", "[]");
    expect(readCart()).toEqual([]);
    localStorage.setItem("cart", saved);
    expect(readCart()[0].selection).toEqual({ ...white, width: "2400", note: "левый" });
    removeFromCart(readCart()[0].id);
    expect(readCart().map((i) => i.id)).toEqual(["p1:SKU-2"]);
  });
});
