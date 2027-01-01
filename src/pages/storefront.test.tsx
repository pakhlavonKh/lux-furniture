// src/pages/storefront.test.tsx — the shop as a visitor uses it: the desk of the first screen, the
// place against the wall, a model with its choices, the calculation sent to the manager.
import { readdirSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider, type RouteObject } from "react-router-dom";
import { vi } from "vitest";
import { LanguageUrlSync } from "@/components/common/LanguageUrlSync";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { furnitureTypes } from "@/data/furnitureTypes";
import { ROOMS } from "@/data/rooms";
import { loadStaticProducts } from "@/data/staticCatalog";
import { clearCart, readCart } from "@/lib/cart";
import { setDecor } from "@/lib/decor";
import { detectSystemLanguage, withLangAtEnd } from "@/lib/languageUrl";
import Cart from "./Cart";
import Catalog from "./Catalog";
import CollectionDetail from "./CollectionDetail";
import Contact from "./Contact";
import Corporate from "./Corporate";
import Delivery from "./Delivery";
import Home from "./Home";
import Product from "./Product";
import RoomsPage from "./RoomsPage";

const staticProducts = loadStaticProducts();

vi.mock("@/hooks/useCatalog", () => ({
  useProducts: () => ({
    data: { products: staticProducts, source: "static" },
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  useProduct: (slug?: string) => ({
    data: { product: staticProducts.find((p) => p.slug === slug) || null, source: "static" },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useDiscounts: () => ({ discounts: [] }),
  useNews: () => ({ data: [] }),
}));

const routes: RouteObject[] = [
  { path: "/", element: <Home /> },
  { path: "/catalog", element: <Catalog /> },
  { path: "/category/:slug", element: <Catalog /> },
  { path: "/rooms", element: <RoomsPage /> },
  { path: "/series/:slug", element: <CollectionDetail /> },
  { path: "/product/:slug", element: <Product /> },
  { path: "/corporate", element: <Corporate /> },
  { path: "/delivery", element: <Delivery /> },
  { path: "/contact", element: <Contact /> },
  { path: "/cart", element: <Cart /> },
  { path: "*", element: <p>other page</p> },
];

function open(path: string, language: string | null = "en") {
  if (language) {
    localStorage.setItem("language", language);
    localStorage.setItem("languageSource", "manual");
  }
  const withLanguage = routes.map((route) => ({
    ...route,
    element: (
      <>
        <LanguageUrlSync />
        {route.element}
      </>
    ),
  }));
  const router = createMemoryRouter(withLanguage, { initialEntries: [path] });
  const view = render(
    <LanguageProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </LanguageProvider>
  );
  const address = () => `${router.state.location.pathname}${router.state.location.search}`;
  return { ...view, router, address };
}

beforeEach(() => {
  localStorage.clear();
  clearCart();
  setDecor("wo");
});

describe("home page", () => {
  it("puts the desk pulled to any width into the calculation", () => {
    const { router } = open("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Furniture made to your size 1.600 mm$/);
    expect(screen.queryByRole("button", { name: "Get a quote for this desk" })).toBeNull();

    fireEvent.change(screen.getByRole("slider"), { target: { value: "2050" } });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/2.050 mm$/);
    // One button on the screen: the catalogue gives place to the desk just pulled.
    expect(screen.queryByRole("link", { name: "Choose furniture" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Get a quote for this desk" }));

    expect(router.state.location.pathname).toBe("/cart");
    expect(readCart()[0]).toMatchObject({
      slug: "stol-ofisnyy-alto-31",
      selection: { colorMode: "single", primary: "halifax-oak", width: "2050", depth: "900", height: "750" },
    });
  });

  it("has a picture of the desk for every width it can be pulled to", () => {
    open("/");
    const { min, max, step } = screen.getByRole<HTMLInputElement>("slider");
    expect([min, max, step]).toEqual(["1200", "2400", "50"]);
    const files = new Set(readdirSync("src/assets/hero"));
    const frames = (kind: string, from: number, to: number) =>
      Array.from({ length: (to - from) / 50 + 1 }, (_, i) => `${kind}-${from + i * 50}.webp`);
    const wanted = [...frames("desktop", 1200, 2400), ...frames("phone", 1000, 1800)];
    expect(wanted.filter((file) => !files.has(file))).toEqual([]);
  });

  it("takes a standard width from the catalogue, without own dimensions", () => {
    open("/");
    fireEvent.change(screen.getByRole("slider"), { target: { value: "1800" } });
    fireEvent.click(screen.getByRole("button", { name: "Get a quote for this desk" }));
    expect(readCart()[0].size).toBe("1800*900*750");
    expect(readCart()[0].selection?.width).toBeUndefined();
  });

  it("shows four rooms and five decors", () => {
    const { container } = open("/");
    expect([...container.querySelectorAll(".tiles a")].map((a) => a.getAttribute("href"))).toEqual([
      "/rooms#office",
      "/rooms#meeting",
      "/rooms#bedroom",
      "/rooms#team",
    ]);
    const swatches = within(container.querySelector<HTMLElement>(".colours")!).getAllByRole("button");
    expect(swatches).toHaveLength(5);
    fireEvent.click(swatches[4]);
    expect(container.querySelector('.colours__room[data-shown="true"] img')).toHaveAttribute("alt", "oak");
  });

  it("keeps old links to the catalogue working", () => {
    expect(open("/?type=desks&lang=en").address()).toBe("/catalog?type=desks&lang=en");
  });

  it("writes the language at the end of the address", () => {
    const languages = vi.spyOn(navigator, "languages", "get").mockReturnValue(["ru-RU", "en-US"]);
    expect(detectSystemLanguage()).toBe("ru");
    expect(withLangAtEnd("?lang=en&group=alto", "uz")).toBe("group=alto&lang=uz");

    const { address, container } = open("/catalog?series=alto", null);
    expect(address()).toBe("/catalog?series=alto&lang=ru");
    // The header shows the current language only, the others are behind it.
    fireEvent.click(screen.getByRole("button", { name: "Ру Язык: Русский" }));
    fireEvent.click(within(container.querySelector("header")!).getByRole("button", { name: "Oʻzbekcha" }));
    expect(address()).toBe("/catalog?series=alto&lang=uz");
    languages.mockRestore();
  });
});

describe("rooms", () => {
  it("go into the calculation as a whole, in the colours of the picture", () => {
    open("/rooms");
    const [, meeting] = screen.getAllByRole("button", { name: "Quote this room" });
    fireEvent.click(meeting);
    expect(readCart().map((item) => [item.slug, item.size, item.quantity])).toEqual([
      ["stol-dlya-peregovorov-negoziatore-209", "4000*1600*750", 1],
      ["tumba-ofisnaya-alto-37", "1722*490*835", 1],
    ]);
    expect(readCart()[0].selection).toMatchObject({ colorMode: "single", primary: "halifax-oak" });
  });

  it("have a dot on every model they are made of", () => {
    const { container } = open("/rooms");
    const spots = [...container.querySelectorAll<HTMLAnchorElement>(".spot")];
    expect(spots).toHaveLength(ROOMS.reduce((sum, room) => sum + room.pieces.length, 0));
    for (const spot of spots) {
      const slug = spot.getAttribute("href")!.replace("/product/", "");
      expect(staticProducts.some((p) => p.slug === slug), slug).toBe(true);
    }
  });
});

describe("catalogue", () => {
  const cards = (container: HTMLElement) => container.querySelectorAll(".model").length;

  it("begins with the types of furniture", () => {
    const { container } = open("/catalog");
    const tiles = [...container.querySelectorAll(".type-tile")];
    expect(tiles).toHaveLength(furnitureTypes.length + 1);
    expect(tiles[0]).toHaveAttribute("href", "/category/desks");
    expect(cards(container)).toBe(0);
  });

  it("shows one picture for the models of a series", () => {
    const { container } = open("/category/document-cabinets");
    expect(cards(container)).toBe(13);
    expect(screen.getByRole("link", { name: /^ALTO\s*9 models$/ })).toBeInTheDocument();
  });

  it("fills the wall with cabinets and adds them to the calculation", () => {
    const { address } = open("/category/document-cabinets");
    fireEvent.click(screen.getByRole("button", { name: "Fit to your wall" }));
    expect(address()).toBe("/category/document-cabinets?w=3350&h=2100&lang=en");
    expect(screen.getByText("4 cabinets will fit, 150 mm left")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox", { name: "Width" }), { target: { value: "2400" } });
    expect(screen.getByText("3 cabinets will fit, wall to wall")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    expect(readCart().reduce((sum, item) => sum + item.quantity, 0)).toBe(3);
  });

  it("makes the cabinets to measure and sends their own size with them", () => {
    open("/category/document-cabinets?w=3350&h=2100");
    fireEvent.click(screen.getByRole("button", { name: /^Make it exactly 3.350 mm$/ }));
    expect(screen.getByText("4 cabinets will fit, wall to wall")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    const cart = readCart();
    expect(cart.reduce((sum, item) => sum + item.quantity, 0)).toBe(4);
    for (const { selection } of cart) expect(selection).toMatchObject({ width: "837", depth: "456", height: "2100" });

    fireEvent.click(screen.getByRole("button", { name: "Back to the standard size" }));
    expect(screen.getByText("4 cabinets will fit, 150 mm left")).toBeInTheDocument();
    clearCart();

    // no model of the catalogue is that narrow: it is made to measure at once
    fireEvent.change(screen.getByRole("textbox", { name: "Width" }), { target: { value: "500" } });
    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    expect(readCart()).toHaveLength(1);
    expect(readCart()[0].selection?.width).toBe("500");
    clearCart();
  });

  it("shows only what fits the measured wall", () => {
    const all = cards(open("/category/document-cabinets").container);
    const low = open("/category/document-cabinets?w=2000&h=1000");
    expect(cards(low.container)).toBeGreaterThan(0);
    expect(cards(low.container)).toBeLessThan(all);
    fireEvent.click(within(low.container.querySelector<HTMLElement>(".wall")!).getByRole("button", { name: "Close" }));
    expect(low.address()).toBe("/category/document-cabinets?lang=en");
  });

  it("filters by kind and remembers it in the address", () => {
    const { container, address } = open("/category/document-cabinets");
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    const sheet = within(screen.getByRole("dialog", { name: "Filter" }));
    fireEvent.click(sheet.getByRole("button", { name: "Open shelving" }));
    expect(address()).toBe("/category/document-cabinets?kind=open&lang=en");
    const found = cards(container);
    expect(found).toBeGreaterThan(0);
    fireEvent.click(sheet.getByRole("button", { name: new RegExp(`^Show ${found} model`) }));
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^Open shelving/ }));
    expect(address()).toBe("/category/document-cabinets?lang=en");
    expect(cards(container)).toBe(13);
  });

  it("finds models by words", () => {
    const { container } = open("/catalog?q=alto desk");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Search: alto desk");
    expect(cards(container)).toBeGreaterThan(1);
    expect(container.querySelector(".model__name")).toHaveTextContent(/ALTO$/);
  });
});

describe("series and product", () => {
  const article = (container: HTMLElement) => container.querySelector(".mk-rows dd")!.textContent;

  it("shows what there is in a series, a picture for each type", () => {
    const { container } = open("/series/art-vision");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("ART VISION");
    const names = [...container.querySelectorAll(".series-list .model__name")].map((n) => n.textContent);
    expect(names).toContain("Desks");
    expect(new Set(names).size).toBe(names.length);
  });

  it("tells about a series in the words of the catalogue, folded", () => {
    const { container } = open("/series/alto");
    expect(container.querySelector(".mk-head__text")).toHaveTextContent(/^ALTO is an executive office series[^.]*\.$/);
    expect(screen.getByText("About the series")).toBeInTheDocument();
    expect(screen.getByText("Vatan Oak / Wenge")).toBeInTheDocument();
    expect(container.querySelectorAll("details[open]")).toHaveLength(0);
    expect(screen.queryByText("How the meeting tables are built")).toBeNull();
  });

  it("gives the figures of meeting tables on the pages of their series", () => {
    const { container } = open("/series/vesta");
    expect(screen.getByText("How the meeting tables are built")).toBeInTheDocument();
    expect([...container.querySelectorAll(".figures .mk-num")].map((n) => n.textContent)).toEqual(["8", "30", "120"]);
    // Nothing of its own is known about the series.
    expect(screen.queryByText("About the series")).toBeNull();
  });

  it("changes the article with the size and the material", () => {
    const { container } = open("/product/stol-ofisnyy-alto-31");
    expect(article(container)).toBe("OFF-ALT-TBL-L16-1609075");
    fireEvent.click(screen.getByRole("button", { name: "1800 × 900 × 750" }));
    expect(article(container)).toBe("OFF-ALT-TBL-L16-1809075");
    const [, other] = within(screen.getByRole("group", { name: "Material" })).getAllByRole("button");
    fireEvent.click(other);
    expect(article(container)).toBe("OFF-ALT-TBL-M16-1809075");
  });

  it("switches between the models of the family", () => {
    const { router } = open("/product/shkaf-dlya-dokumentov-nisha-2-dveri-alto-42");
    const family = within(screen.getByRole("navigation", { name: "Models" })).getAllByRole("link");
    expect(family).toHaveLength(9);
    expect(family.filter((a) => a.getAttribute("aria-current"))).toHaveLength(1);
    fireEvent.click(family[0]);
    expect(router.state.location.pathname).toBe(family[0].getAttribute("href"));
  });

  it("lets choose the filling of a cabinet of the same size by its picture", () => {
    const { container } = open("/product/shkaf-ofisnyy-alyum-fasad-genesis-165");
    const picture = () => container.querySelector(".pstage img")!.getAttribute("src");
    const versions = within(screen.getByRole("group", { name: "Version" })).getAllByRole("button");
    expect(versions).toHaveLength(2);
    expect(article(container)).toContain("9042206-02");
    const first = picture();
    fireEvent.click(versions[1]);
    expect(article(container)).toContain("9042206-03");
    expect(picture()).not.toBe(first);

    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    const cart = open("/cart");
    expect(within(cart.container).getByText(/version 2/)).toBeInTheDocument();
  });

  it("can be pulled to another width", () => {
    const { container } = open("/product/stol-ofisnyy-alto-31");
    fireEvent.click(screen.getByRole("button", { name: "Sizes" }));
    fireEvent.change(within(container.querySelector<HTMLElement>(".pstage")!).getByRole("slider"), { target: { value: "2250" } });
    expect(screen.getByLabelText("Width")).toHaveValue("2250");
    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    expect(readCart()[0].selection).toMatchObject({ width: "2250", depth: "900", height: "750" });
  });

  it("sends own dimensions and a special decor with the model", () => {
    open("/product/stol-ofisnyy-alto-31");
    fireEvent.click(screen.getByRole("button", { name: "Your own" }));
    fireEvent.change(screen.getByLabelText("Width"), { target: { value: "21a50" } });
    expect(screen.getByLabelText("Width")).toHaveValue("2150");
    fireEvent.click(screen.getByRole("button", { name: "Another of 200 decors" }));
    fireEvent.change(screen.getByLabelText("Which decor do you need"), { target: { value: "Walnut" } });
    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    expect(readCart()[0].selection).toEqual({
      colorMode: "custom",
      customColor: "Walnut",
      width: "2150",
      depth: "900",
      height: "750",
    });
  });

  it("does not call an untouched size the customer's own", () => {
    open("/product/stol-ofisnyy-alto-31");
    fireEvent.click(screen.getByRole("button", { name: "Your own" }));
    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    expect(readCart()[0].selection?.width).toBeUndefined();
  });

  it("answers with a page for a model that does not exist", () => {
    open("/product/no-such-model");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/not found/i);
    expect(screen.getAllByRole("link", { name: /catalog/i }).length).toBeGreaterThan(0);
  });
});

describe("calculation", () => {
  it("shows a model that is not in the catalogue any more, without a link", () => {
    localStorage.setItem(
      "cart",
      JSON.stringify([{ id: "a", productId: "gone", slug: "stol-ofisnyy-alto-31", name: "Desk", price: 0, image: "", quantity: 1, size: "1600*900*750" }])
    );
    window.dispatchEvent(new StorageEvent("storage", { key: "cart" }));
    const { container } = open("/cart");
    const line = container.querySelector<HTMLElement>(".request-line")!;
    expect(line.querySelector("img")?.getAttribute("src")).toContain("/shots/31-1-");
    expect(within(line).queryByRole("link")).toBeNull();
    clearCart();
  });

  it("goes to the manager as a list of models and then is empty", async () => {
    const sent: RequestInit[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (String(input).endsWith("/api/leads")) sent.push(init!);
      await new Promise((resolve) => setTimeout(resolve, 20)); // an answer never comes at once
      return new Response(JSON.stringify({ success: true, data: [] }), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    });
    open("/category/document-cabinets?w=1600&h=2100");
    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    const { container } = open("/cart");
    expect(screen.getByText(/2 pieces, 1.6 m along the wall/)).toBeInTheDocument();

    // The page must hold its copy of the list before the calculation is emptied: otherwise a browser
    // paints the empty page in between and the form starts anew.
    let thanksCameFirst = false;
    const onCleared = () => {
      thanksCameFirst = Boolean(screen.queryByText("A manager has your request"));
    };
    window.addEventListener("cartUpdated", onCleared, { once: true });

    const send = screen.getByRole("button", { name: "Send for a quote" });
    fireEvent.click(send);
    expect(screen.getByText("Tell us your name")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ali" } });
    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "90 123 45 67" } });
    fireEvent.click(send);

    expect(await screen.findByText("A manager has your request")).toBeInTheDocument();
    const body = JSON.parse(String(sent[0].body));
    expect(body).toMatchObject({ name: "Ali", phone: "+998901234567", message: "" });
    // The manager reads the list in Russian, whatever the language of the site.
    expect(body.items[0]).toMatchObject({ size: "800 × 456 × 1968 мм", quantity: 1 });
    expect(body.items[0].name).toMatch(/^Шкаф для документов ALTO/);
    expect(body.items[0].color).toBe("Комбинированный: Венге Магия (H1137) + Дуб Галифакс (H1180)");

    // What was sent stays on the page, the calculation itself is empty.
    await waitFor(() => expect(readCart()).toHaveLength(0));
    expect(thanksCameFirst).toBe(true);
    expect(container.querySelectorAll(".request-line")).toHaveLength(2);
    expect(screen.getByText("A manager has your request")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send for a quote" })).toBeNull();
    vi.restoreAllMocks();
  });

  it("takes a telephone number alone: the manager asks for the rest", async () => {
    const sent: RequestInit[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (String(input).endsWith("/api/leads")) sent.push(init!);
      return new Response(JSON.stringify({ success: true }), { status: 201, headers: { "content-type": "application/json" } });
    });
    open("/");
    fireEvent.click(screen.getByRole("button", { name: "Call me" }));
    expect(screen.getByText(/leave a phone number|phone/i, { selector: ".mk-field__error" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "90 123 45 67" } });
    fireEvent.click(screen.getByRole("button", { name: "Call me" }));
    expect(await screen.findByText("A manager has your request")).toBeInTheDocument();
    expect(JSON.parse(String(sent[0].body))).toMatchObject({ name: "No name given", phone: "+998901234567" });
    vi.restoreAllMocks();
  });
});

describe("information pages", () => {
  it("have no broken links in the footer", () => {
    const { container } = open("/corporate");
    expect(screen.getByText("Direct purchases")).toBeInTheDocument();
    const known = [
      "/", "/catalog", "/series", "/rooms", "/corporate", "/delivery", "/about", "/contact", "/cart",
      "/account", "/privacy", "/terms",
    ];
    const links = Array.from(container.querySelectorAll("footer a[href^='/']")).map((a) => a.getAttribute("href")!);
    expect(links.length).toBeGreaterThan(8);
    for (const href of links) expect(known, href).toContain(href);
  });

  it("tell about delivery and give the telephone", () => {
    open("/delivery");
    expect(screen.getByText("Republic of Karakalpakstan")).toBeInTheDocument();
    expect(screen.getByText("Samarkand")).toBeInTheDocument();
    expect(screen.getByText("Payme")).toBeInTheDocument();
    open("/contact");
    const phones = screen.getAllByRole("link", { name: /\+998 95 521 50 50/ });
    expect(phones.some((a) => a.getAttribute("href") === "tel:+998955215050")).toBe(true);
  });
});
