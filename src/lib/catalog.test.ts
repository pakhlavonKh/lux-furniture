import type { Discount, ProductData } from "@/lib/api";
import { ApiError, resolveMediaUrl } from "@/lib/api";
import { loadStaticProducts } from "@/data/staticCatalog";
import {
  ASSORTMENT_GROUPS,
  PRIMARY_LAMINATE_SWATCHES,
  getAssortmentGroupForProduct,
  getSeriesProfile,
} from "@/data/catalogueConfig";
import {
  UZBEKISTAN_DELIVERY_REGIONS,
  CONFIRMED_SHOWROOMS,
  SUPPORTED_PAYMENT_METHODS,
} from "@/data/companyInfo";
import {
  applyDiscount,
  categoriesWithProducts,
  discountFor,
  isOrderableId,
  isPriceOnRequest,
  nameWithSeries,
  priceRange,
  productArticleSku,
  productSizes,
  subcategoriesWithProducts,
  uploadedPhotos,
  variantLabel,
  versionNumber,
} from "@/lib/catalog";
import { clearRecentlyViewed, readRecentlyViewed, recordProductView } from "@/lib/recentlyViewed";
import { formatPrice, interpolate } from "@/lib/format";
import { displayPhone, formatNational, isCompletePhone, nationalDigits, normalizeUzPhone, toE164 } from "@/lib/phone";
import { safeRedirect } from "@/lib/auth";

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

  it("keeps the 9 national digits of anything typed, pasted or autofilled", () => {
    expect(nationalDigits("+998 90 123-45-67")).toBe("901234567");
    expect(nationalDigits("998901234567")).toBe("901234567");
    expect(nationalDigits("90 12")).toBe("9012");
    expect(nationalDigits("9012345678999")).toBe("901234567");
  });

  it("masks the number as it is typed", () => {
    expect(formatNational("9")).toBe("9");
    expect(formatNational("901")).toBe("90 1");
    expect(formatNational("901234567")).toBe("90 123 45 67");
    expect(isCompletePhone("901234567")).toBe(true);
    expect(isCompletePhone("90123456")).toBe(false);
    expect(isCompletePhone("012345678")).toBe(false);
    expect(toE164("901234567")).toBe("+998901234567");
    expect(displayPhone("+998901234567")).toBe("+998 90 123 45 67");
  });
});

describe("auth redirects", () => {
  it("only follows same-site paths", () => {
    expect(safeRedirect("/checkout")).toBe("/checkout");
    expect(safeRedirect("//evil.example")).toBeNull();
    expect(safeRedirect("https://evil.example")).toBeNull();
    expect(safeRedirect(null)).toBeNull();
  });
});

describe("manufacturer catalogue config and client feedback rules", () => {
  it("maps every static product into a configured assortment group", () => {
    const validIds = new Set(ASSORTMENT_GROUPS.map((g) => g.id));
    for (const p of loadStaticProducts()) {
      expect(validIds.has(getAssortmentGroupForProduct(p))).toBe(true);
    }
  });

  it("provides ~5 main laminate swatches, ArtVision profile and the article number", () => {
    expect(PRIMARY_LAMINATE_SWATCHES).toHaveLength(5);
    expect(getSeriesProfile("art-vision")?.warrantyMonths).toBe(36);
    const sample = product({
      slug: "art-vision-desk",
      collections: ["art-vision"],
      subcategory: "office-desks",
      variants: [{ sku: "OFF-AVS-TBL-L16-16516575", price: 0, stock: 0 }],
    });
    expect(productArticleSku(sample)).toBe("OFF-AVS-TBL-L16-16516575");
    // Only photos of the shop itself: nothing is shown in their place.
    expect(uploadedPhotos(sample)).toEqual([]);
  });

  it("puts the series into the name before the details, and only once", () => {
    expect(nameWithSeries("Шкаф офисный (ниша, 2 двери)", "ALTO")).toBe("Шкаф офисный ALTO (ниша, 2 двери)");
    expect(nameWithSeries("Стол офисный", "ALTO")).toBe("Стол офисный ALTO");
    expect(nameWithSeries("Стол Alto", "ALTO")).toBe("Стол Alto");
    expect(nameWithSeries("Стол", "")).toBe("Стол");
  });

  it("lists photos from the main one and sizes without repeats", () => {
    const photos = [
      { url: "https://x.uz/1.webp", public_id: "1" },
      { url: "https://x.uz/2.webp", public_id: "2", isPrimary: true },
      { url: "https://x.uz/1.webp", public_id: "1" },
    ];
    expect(uploadedPhotos({ images: photos })).toEqual(["https://x.uz/2.webp", "https://x.uz/1.webp"]);
    const variants = ["1600*900*750", "1600*900*750", "1800*900*750"].map((size, i) => ({ sku: String(i), size, price: 0, stock: 0 }));
    expect(productSizes(product({ variants }))).toEqual(["1600*900*750", "1800*900*750"]);
  });

  it("numbers the versions of one size, but not the colours", () => {
    const variants = [
      { sku: "A-01", size: "900*420*2063", material: "ЛДСП", price: 0, stock: 0 },
      { sku: "A-02", size: "900*420*2063", material: "ЛДСП", price: 0, stock: 0 },
      { sku: "B", size: "1400*420*2063", material: "ЛДСП", price: 0, stock: 0 },
      { sku: "C-1", size: "800*420*800", color: "Дуб", price: 0, stock: 0 },
      { sku: "C-2", size: "800*420*800", color: "Белый", price: 0, stock: 0 },
    ];
    const cabinet = product({ variants });
    expect(variants.map((v) => versionNumber(cabinet, v))).toEqual([1, 2, undefined, undefined, undefined]);
  });

  it("lists Uzbekistan regions (12 regions + Tashkent + Karakalpakstan), 3 payment methods, and only confirmed showrooms", () => {
    expect(UZBEKISTAN_DELIVERY_REGIONS).toHaveLength(14);
    expect(SUPPORTED_PAYMENT_METHODS.map((m) => m.id)).toEqual(["payme", "bank_transfer", "cash"]);
    expect(CONFIRMED_SHOWROOMS.map((s) => s.id)).toEqual(["samarkand", "fergana"]);
  });

  it("records and clears recently viewed products in storage", () => {
    clearRecentlyViewed();
    recordProductView(product({ slug: "desk-1" }));
    recordProductView(product({ slug: "desk-2" }));
    expect(readRecentlyViewed().map((i) => i.slug)).toEqual(["desk-2", "desk-1"]);
    clearRecentlyViewed();
    expect(readRecentlyViewed()).toEqual([]);
  });
});
