// src/pages/storefront.test.tsx — the shop as a visitor uses it: the desk of the first screen, the
// place against the wall, a model with its choices, the calculation sent to the manager.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider, type RouteObject } from "react-router-dom";
import { vi } from "vitest";
import { LanguageUrlSync } from "@/components/common/LanguageUrlSync";
import { LanguageProvider } from "@/contexts/LanguageContext";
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
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Furniture made to your size");

    const width = screen.getByRole("slider");
    fireEvent.change(width, { target: { value: "2050" } });
    expect(screen.getByText(/made to order, a manager confirms the price/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Quote this desk" }));

    expect(router.state.location.pathname).toBe("/cart");
    expect(readCart()[0]).toMatchObject({
      slug: "stol-ofisnyy-alto-31",
      selection: { primary: "wenge-magic", secondary: "halifax-oak", width: "2050", depth: "900", height: "750" },
    });
  });

  it("takes a standard width from the catalogue, without own dimensions", () => {
    open("/");
    fireEvent.change(screen.getByRole("slider"), { target: { value: "1800" } });
    expect(screen.getByText(/standard size/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Quote this desk" }));
    expect(readCart()[0].size).toBe("1800*900*750");
    expect(readCart()[0].selection?.width).toBeUndefined();
  });

  it("puts a whole room into the calculation in the colours of the room", () => {
    open("/");
    fireEvent.click(screen.getByRole("button", { name: "Meeting room" }));
    fireEvent.click(screen.getByRole("button", { name: "Quote this room" }));
    expect(readCart().map((item) => [item.slug, item.size, item.quantity])).toEqual([
      ["stol-dlya-peregovorov-negoziatore-209", "4000*1600*750", 1],
      ["tumba-ofisnaya-alto-37", "1722*490*835", 1],
    ]);
    expect(readCart()[0].selection).toMatchObject({ colorMode: "single", primary: "halifax-oak" });
  });

  it("keeps old links to the catalogue working", () => {
    expect(open("/?type=desks&lang=en").address()).toBe("/catalog?type=desks&lang=en");
  });

  it("writes the language at the end of the address", () => {
    const languages = vi.spyOn(navigator, "languages", "get").mockReturnValue(["ru-RU", "en-US"]);
    expect(detectSystemLanguage()).toBe("ru");
    expect(withLangAtEnd("?lang=en&group=alto", "uz")).toBe("group=alto&lang=uz");

    const { address } = open("/catalog?series=alto", null);
    expect(address()).toBe("/catalog?series=alto&lang=ru");
    fireEvent.click(screen.getByRole("button", { name: "UZ" }));
    expect(address()).toBe("/catalog?series=alto&lang=uz");
    languages.mockRestore();
  });
});

describe("catalogue", () => {
  it("fills the wall with cabinets and adds them to the calculation", () => {
    open("/category/document-cabinets");
    expect(screen.getByText("4 cabinets will fit: 800 × 456 × 1968")).toBeInTheDocument();
    expect(screen.getByText(/150 mm will be left at the side and 132 mm above/)).toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox", { name: "Width, mm" }), { target: { value: "2400" } });
    expect(screen.getByText("3 cabinets will fit: 800 × 456 × 1968")).toBeInTheDocument();
    expect(screen.getByText(/Exactly from wall to wall/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add 3 cabinets to quote" }));
    expect(readCart().reduce((sum, item) => sum + item.quantity, 0)).toBe(3);
  });

  it("says which models are too tall for the place", () => {
    open("/category/document-cabinets?w=2000&h=1900");
    expect(screen.getAllByText(/mm taller than your place/).length).toBeGreaterThan(0);
  });

  it("filters by kind, groups by series and remembers it in the address", () => {
    const { container, address } = open("/category/document-cabinets");
    const cards = () => container.querySelectorAll(".model").length;
    expect(cards()).toBe(24);

    fireEvent.click(screen.getByRole("button", { name: "Open shelving" }));
    expect(cards()).toBeLessThan(24);
    expect(address()).toBe("/category/document-cabinets?kind=open&lang=en");

    fireEvent.click(screen.getByRole("button", { name: "By Series" }));
    expect(address()).toContain("view=series");
    expect(screen.getAllByRole("link", { name: "Open Series" }).length).toBeGreaterThan(1);
  });

  it("finds models by words and clears the search", () => {
    const { address } = open("/catalog?q=alto desk");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Search: alto desk");
    fireEvent.click(screen.getByRole("button", { name: /Remove filter/ }));
    expect(address()).toBe("/catalog?lang=en");
  });

  it("puts a card into the calculation and takes it out again", () => {
    const { container } = open("/catalog?series=alto");
    const card = container.querySelector<HTMLElement>(".model")!;
    fireEvent.click(within(card).getByRole("button", { name: /^Add to quote/ }));
    expect(readCart()).toHaveLength(1);
    fireEvent.click(within(card).getByRole("button", { name: /^Remove from quote/ }));
    expect(readCart()).toHaveLength(0);
  });
});

describe("series and product", () => {
  it("shows a series as cards and as a table", () => {
    open("/series/art-vision");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("ART VISION");
    expect(document.querySelectorAll(".model").length).toBeGreaterThan(5);
    fireEvent.click(screen.getByRole("button", { name: "Table" }));
    expect(screen.getByText("OFF-AVS-TBL-L16-1208075")).toBeInTheDocument();
    expect(document.querySelectorAll(".model")).toHaveLength(0);
  });

  it("changes the article with the size and the material", () => {
    const { container } = open("/product/stol-ofisnyy-alto-31");
    const article = () => container.querySelector(".product__sku")!.textContent;
    expect(article()).toContain("OFF-ALT-TBL-L16-1609075");
    fireEvent.click(screen.getByRole("button", { name: "1800 × 900 × 750" }));
    expect(article()).toContain("OFF-ALT-TBL-L16-1809075");
    const [, other] = within(screen.getByRole("group", { name: "Material" })).getAllByRole("button");
    fireEvent.click(other);
    expect(article()).toContain("OFF-ALT-TBL-M16-1809075");
  });

  it("tells about a series in the words of the catalogue", () => {
    open("/series/alto");
    expect(screen.getByText(/^ALTO is an executive office series/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "About the series" })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: "Main colour Vatan Oak / Wenge" })).toBeInTheDocument();
    expect(screen.queryByText("How the meeting tables are built")).toBeNull();
  });

  it("explains the construction of meeting tables on the pages of their series", () => {
    const { container } = open("/series/vesta");
    expect(screen.getByText("How the meeting tables are built")).toBeInTheDocument();
    expect([...container.querySelectorAll(".figures .mk-num")].map((n) => n.textContent)).toEqual(["8000", "30", "120"]);
    // Nothing of its own is known about the series.
    expect(screen.queryByRole("heading", { name: "About the series" })).toBeNull();
  });

  it("lets choose the filling of a cabinet of the same size by its picture", () => {
    const { container } = open("/product/shkaf-ofisnyy-alyum-fasad-genesis-165");
    const article = () => container.querySelector(".product__sku")!.textContent;
    const picture = () => container.querySelector(".pstage img")!.getAttribute("src");
    const versions = within(screen.getByRole("group", { name: "Version" })).getAllByRole("button");
    expect(versions).toHaveLength(2);
    expect(article()).toContain("9042206-02");
    const first = picture();
    fireEvent.click(versions[1]);
    expect(article()).toContain("9042206-03");
    expect(picture()).not.toBe(first);

    fireEvent.click(screen.getByRole("button", { name: "Add to quote" }));
    open("/cart");
    expect(screen.getByText(/version 2/)).toBeInTheDocument();
  });

  it("sends own dimensions and a special decor with the model", () => {
    open("/product/stol-ofisnyy-alto-31");
    fireEvent.click(screen.getByRole("button", { name: "My own size" }));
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
    fireEvent.click(screen.getByRole("button", { name: "My own size" }));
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
    fireEvent.click(screen.getByRole("button", { name: "Add 2 cabinets to quote" }));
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
});

describe("information pages", () => {
  it("have no broken links in the footer", () => {
    const { container } = open("/corporate");
    expect(screen.getByText("Direct Corporate Purchases")).toBeInTheDocument();
    const known = [
      "/", "/catalog", "/series", "/rooms", "/corporate", "/delivery", "/about", "/contact", "/cart",
      "/account", "/privacy", "/terms",
    ];
    const links = Array.from(container.querySelectorAll("footer a[href^='/']")).map((a) => a.getAttribute("href")!);
    expect(links.length).toBeGreaterThan(20);
    for (const href of links) {
      expect(known.includes(href.split("#")[0]) || href.startsWith("/category/"), href).toBe(true);
    }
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
