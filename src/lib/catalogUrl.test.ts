import { catalogHref, isCatalogPath } from "@/lib/catalogUrl";

describe("addresses of the catalogue", () => {
  it("give a type and a group addresses of their own, the rest stays in the query", () => {
    expect(catalogHref()).toBe("/catalog");
    expect(catalogHref({ type: "desks" })).toBe("/category/desks");
    expect(catalogHref({ type: "desks", series: "alto" })).toBe("/category/desks?series=alto");
    expect(catalogHref({ group: "staff-office", q: " стол " })).toBe("/category/staff-office?q=%D1%81%D1%82%D0%BE%D0%BB");
    expect(catalogHref({ type: "desks", group: "staff-office" })).toBe("/category/desks?group=staff-office");
    expect(catalogHref({ type: "nonsense", discounted: true })).toBe("/catalog?discounted=1");
    // Ids of the former table of types.
    expect(catalogHref({ type: "pedestals" })).toBe("/category/mobile-pedestals");
  });

  it("are told from other pages", () => {
    expect(["/catalog", "/category/desks"].every(isCatalogPath)).toBe(true);
    expect(["/", "/series", "/product/x"].some(isCatalogPath)).toBe(false);
  });
});
