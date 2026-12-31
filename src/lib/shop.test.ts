// Rules shared by the storefront and the admin panel: stock, series, orders, campaigns, contacts.
import type { Collection, ProductData } from "@/lib/api";
import type { Order } from "@/hooks/profileHooks";
import { matchesText } from "@/components/admin/matchesText";
import { availabilityLabelKey, featuredFirst, isInStock, stockLeft } from "@/lib/catalog";
import { readCart } from "@/lib/cart";
import { discountState, shopDate } from "@/lib/discounts";
import { addOrderToCart, ORDER_TIMELINE, orderItemLabel, orderStatusTone, orderTimelineStep } from "@/lib/orders";
import { normalizeContactPhone, normalizeUzPhone } from "@/lib/phone";
import { productSummary } from "@/lib/productSummary";
import { mergeSeries } from "@/lib/series";
import { typeById } from "@/data/furnitureTypes";
import { detectSystemLanguage } from "@/lib/languageUrl";
import { vi } from "vitest";

const product = (availability: ProductData["availability"], ...stock: number[]) =>
  ({
    slug: "desk",
    availability,
    variants: stock.map((n, i) => ({ sku: `S${i}`, price: 1, stock: n, isActive: true })),
  }) as unknown as ProductData;

describe("stock", () => {
  it("says 'in stock' only while something is left", () => {
    const soldOut = product("in_stock", 0, 0);
    expect(isInStock(soldOut)).toBe(false);
    expect(availabilityLabelKey(soldOut)).toBe("product.outOfStock");

    const partly = product("in_stock", 0, 4);
    expect(isInStock(partly)).toBe(true);
    expect(isInStock(partly, partly.variants[0])).toBe(false);
    expect(stockLeft(partly, partly.variants[1])).toBe(4);
  });

  it("does not count pieces of what is made to order", () => {
    const made = product("made_to_order", 0);
    expect(stockLeft(made)).toBe(Infinity);
    expect(availabilityLabelKey(made)).toBe("product.madeToOrder");
    expect(availabilityLabelKey(product("preorder", 0))).toBe("product.preorder");
  });
});

describe("catalogue order", () => {
  it("shows the products marked in the admin panel first", () => {
    const list = ["a", "b", "c", "d"].map((slug) => ({ slug, isFeatured: slug === "c" }) as ProductData);
    expect(featuredFirst(list).map((p) => p.slug)).toEqual(["c", "a", "b", "d"]);
  });
});

describe("product description", () => {
  const t = (key: string) => key;
  const text = (ru: string) => ({ ru, uz: ru, en: ru });
  const desk = {
    ...product("made_to_order", 0),
    name: text("Стол письменный"),
    collections: ["ueclid"],
    subcategory: "office-desks",
    shortDescription: text("Стол письменный EUCLID"),
  } as ProductData;
  const summary = (extra: Partial<ProductData> = {}) =>
    productSummary({ ...desk, ...extra }, { ...desk.variants[0], size: "1600*900*750", material: "ЛДСП" }, "EUCLID", t, "ru");

  it("does not repeat the title in place of a description", () => {
    expect(summary()).toMatch(/^Стол письменный \(common\.series EUCLID\)\. .*ЛДСП.*1600 × 900 × 750/);
  });

  it("shows what is written in the admin panel", () => {
    expect(summary({ shortDescription: text("Стол письменный EUCLID с кабель-каналом") })).toBe(
      "Стол письменный EUCLID с кабель-каналом"
    );
    expect(summary({ description: text("Полный текст") })).toBe("Полный текст");
  });
});

describe("series", () => {
  const record = (name: string, extra: Partial<Collection> = {}): Collection => ({
    _id: name,
    name,
    displayName: name.toUpperCase(),
    isActive: true,
    ...extra,
  });

  it("shows the built-in series while the API is silent", () => {
    const series = mergeSeries(undefined, "ru");
    expect(series.length).toBeGreaterThan(40);
    expect(series[0]).toMatchObject({ slug: "ueclid", name: "EUCLID" });
  });

  it("adds, renames, describes and hides series from the admin panel", () => {
    const series = mergeSeries(
      [
        record("loft-line", { displayName: "Loft Line", description: "Новая серия" }),
        record("alto", { displayName: "ALTO 2", order: 1 }),
        record("genesis", { isActive: false }),
        record("draft", { isActive: false }),
      ],
      "ru"
    );
    const bySlug = (slug: string) => series.find((s) => s.slug === slug);
    expect(bySlug("loft-line")).toMatchObject({ name: "Loft Line", description: "Новая серия" });
    expect(series[series.length - 1].slug).toBe("loft-line");
    expect(bySlug("alto")).toMatchObject({ name: "ALTO 2" });
    expect(bySlug("genesis")).toBeUndefined();
    expect(bySlug("draft")).toBeUndefined();
  });

  it("opens links with the ids of the former type table", () => {
    expect(typeById("cabinets")?.id).toBe("document-cabinets");
    expect(typeById("conference")?.id).toBe("conference-tables");
    expect(typeById("desks")?.id).toBe("desks");
    expect(typeById("nope")).toBeUndefined();
    expect(typeById(null)).toBeUndefined();
  });
});

describe("orders", () => {
  it("does not say 'on the way' while the furniture is being made", () => {
    const label = (status: string) => ORDER_TIMELINE[orderTimelineStep(status)];
    expect(label("in_production")).toBe("in_production");
    expect(label("ready")).toBe("in_production");
    expect(label("shipped")).toBe("shipped");
    expect(label("delivered")).toBe("delivered");
    expect(label("anything else")).toBe("created");
    expect(orderTimelineStep("cancelled")).toBe(-1);
    expect(["in_production", "ready"].map(orderStatusTone)).toEqual(["processing", "processing"]);
    expect(orderStatusTone("shipped")).toBe("on-way");
  });

  it("shows and repeats the chosen colour and size", () => {
    const selection = { colorMode: "single", primary: "white-platinum", width: "2400", depth: "1200", height: "760" } as const;
    const order = {
      _id: "o1",
      items: [
        {
          nameSnapshot: "Стол",
          quantity: 2,
          totalItemPrice: 10,
          product: { _id: "6b0e61dd07e986037c8b0962", slug: "desk" },
          variantSnapshot: { sku: "SKU-1", size: "1600*900*750", material: "ЛДСП" },
          configuration: { color: "Белый платинум (W980)", customSize: "2400 × 1200 × 760 мм", selection },
          assemblySelected: true,
        },
      ],
    } as Order;
    expect(orderItemLabel(order.items![0], "ru")).toBe(
      "1600 × 900 × 750 · ЛДСП · Белый платинум (W980) · Свой размер: 2400 × 1200 × 760 мм"
    );
    expect(addOrderToCart(order)).toBe(1);
    expect(readCart()[0]).toMatchObject({ selection, assembly: true, quantity: 2, size: "1600*900*750" });
  });
});

describe("campaigns in the admin panel", () => {
  it("shows the calendar day of the shop, not of UTC", () => {
    expect(shopDate("2026-12-30T19:00:00.000Z")).toBe("2026-12-31");
    expect(shopDate("2026-12-31T18:59:59.999Z")).toBe("2026-12-31");
    expect(shopDate(null)).toBe("");
  });

  it("tells a running campaign from a finished one", () => {
    const now = new Date("2026-12-31T12:00:00Z");
    const state = (startDate?: string, endDate?: string, isActive = true) =>
      discountState({ isActive, startDate, endDate }, now);
    expect(state()).toBe("active");
    expect(state("2027-01-05T00:00:00Z")).toBe("scheduled");
    expect(state("2026-12-01T00:00:00Z", "2026-12-20T00:00:00Z")).toBe("finished");
    expect(state(undefined, undefined, false)).toBe("off");
  });

  it("finds a customer by a phone typed in any way", () => {
    const customer = ["Ali Valiev", "+998901234567", null];
    for (const query of ["", "ali", "90 123", "+998 90 123-45-67", "4567"]) expect(matchesText(query, customer), query).toBe(true);
    for (const query of ["vali2", "91 123", "bob"]) expect(matchesText(query, customer), query).toBe(false);
  });
});

describe("contacts", () => {
  it("accepts only numbers that can be called back", () => {
    expect(normalizeUzPhone("000000000")).toBeNull();
    expect(normalizeContactPhone("90 123 45 67")).toBe("+998901234567");
    expect(normalizeContactPhone("+7 900 123-45-67")).toBe("+79001234567");
    for (const wrong of ["", "000000000", "+998 90 123", "9001234567890"]) expect(normalizeContactPhone(wrong), wrong).toBeNull();
  });

  it("opens in Russian for a browser language the site does not have", () => {
    const languages = vi.spyOn(navigator, "languages", "get").mockReturnValue(["kk-KZ"]);
    const language = vi.spyOn(navigator, "language", "get").mockReturnValue("kk-KZ");
    const intl = vi.spyOn(Intl, "DateTimeFormat").mockReturnValue({ resolvedOptions: () => ({ locale: "kk-KZ" }) } as never);
    expect(detectSystemLanguage()).toBe("ru");
    languages.mockRestore();
    language.mockRestore();
    intl.mockRestore();
  });
});
