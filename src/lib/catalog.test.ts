import type { Discount, ProductData } from "@/lib/api";
import { ApiError, resolveMediaUrl } from "@/lib/api";
import {
  applyDiscount,
  categoriesWithProducts,
  discountFor,
  isOrderableId,
  isPriceOnRequest,
  priceRange,
  subcategoriesWithProducts,
  variantLabel,
} from "@/lib/catalog";
import { formatPrice, interpolate } from "@/lib/format";
import { normalizeUzPhone } from "@/lib/phone";

const product = (overrides: Partial<ProductData> = {}): ProductData => ({
  _id: "p1",
  name: { en: "Desk", ru: "Стол", uz: "Stol" },
  slug: "desk",
  category: "office",
  subcategory: "office-desks",
  ikpu: "",
  packageNumber: "",
  basePrice: 0,
  images: [],
  variants: [],
  ...overrides,
});

describe("prices", () => {
  it("treats products without any positive price as 'price on request'", () => {
    expect(isPriceOnRequest(product())).toBe(true);
    expect(isPriceOnRequest(product({ variants: [{ sku: "a", price: 0, stock: 0 }] }))).toBe(true);
  });

  it("computes the range from active variants, falling back to the base price", () => {
    const p = product({
      basePrice: 500,
      variants: [
        { sku: "a", price: 0, stock: 0 },
        { sku: "b", price: 900, stock: 0 },
        { sku: "c", price: 2000, stock: 0, isActive: false },
      ],
    });
    expect(priceRange(p)).toEqual({ min: 500, max: 900 });
  });

  it("formats prices per language", () => {
    expect(formatPrice(4500000, "ru").replace(/\s/g, " ")).toBe("4 500 000 сум");
    expect(formatPrice(4500000, "uz").replace(/\s/g, " ")).toBe("4 500 000 so'm");
    expect(formatPrice(4500000, "en").replace(/\s/g, " ")).toBe("4 500 000 UZS");
  });

  it("interpolates placeholders", () => {
    expect(interpolate("от {price}", { price: "1 сум" })).toBe("от 1 сум");
    expect(interpolate("{missing} stays", {})).toBe("{missing} stays");
  });
});

describe("discounts", () => {
  const discounts = [
    { productIds: ["p1"], percentage: 10, isActive: true },
    { productIds: ["p1"], percentage: 20, isActive: true },
    { productIds: ["p1"], percentage: 50, isActive: false },
  ] as Discount[];

  it("picks the best active discount", () => {
    expect(discountFor("p1", discounts)?.percentage).toBe(20);
    expect(discountFor("p2", discounts)).toBeUndefined();
    expect(applyDiscount(1000, 20)).toBe(800);
  });
});

describe("catalog structure", () => {
  it("lists only categories and subcategories that have products", () => {
    const products = [product(), product({ _id: "p2", category: "home", subcategory: "home-beds" })];
    expect(categoriesWithProducts(products).map((c) => c.id)).toEqual(["office", "home"]);
    expect(subcategoriesWithProducts(products, "office").map((s) => s.id)).toEqual(["office-desks"]);
  });

  it("shows sizes in a readable way and never the SKU", () => {
    expect(variantLabel({ sku: "OFF-1", size: "1800*900*750", material: "ЛДСП", price: 0, stock: 0 })).toBe(
      "1800 × 900 × 750 · ЛДСП"
    );
  });

  it("does not allow ordering products from the offline catalog", () => {
    expect(isOrderableId("static:31")).toBe(false);
    expect(isOrderableId("6b0e61dd07e986037c8b0962")).toBe(true);
  });
});

describe("api helpers", () => {
  it("leaves absolute media URLs alone", () => {
    expect(resolveMediaUrl("https://cdn.example.com/a.webp")).toBe("https://cdn.example.com/a.webp");
    expect(resolveMediaUrl(undefined)).toBe("");
  });

  it("serves uploads from the API origin", () => {
    // In tests (DEV) the API origin is "" because the Vite proxy forwards /uploads.
    expect(resolveMediaUrl("/uploads/x.webp")).toBe("/uploads/x.webp");
  });

  it("separates 'server unavailable' from client errors", () => {
    expect(new ApiError("down", 0).isUnavailable).toBe(true);
    expect(new ApiError("boom", 502).isUnavailable).toBe(true);
    expect(new ApiError("nope", 404).isUnavailable).toBe(false);
  });
});

describe("phone", () => {
  it("normalizes Uzbek phone numbers", () => {
    expect(normalizeUzPhone("+998 90 123-45-67")).toBe("+998901234567");
    expect(normalizeUzPhone("90 123 45 67")).toBe("+998901234567");
    expect(normalizeUzPhone("12345")).toBeNull();
  });
});
