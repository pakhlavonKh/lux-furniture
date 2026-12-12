// src/pages/storefront.test.tsx — integration tests for manufacturer homepage, catalogue, series, product detail, and navigation.
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LanguageUrlSync } from "@/components/common/LanguageUrlSync";
import { detectSystemLanguage, withLangAtEnd } from "@/lib/languageUrl";
import { loadStaticProducts } from "@/data/staticCatalog";
import { Footer } from "@/components/layout/Footer";
import Catalog from "./Catalog";
import CollectionDetail from "./CollectionDetail";
import Product from "./Product";
import Corporate from "./Corporate";
import Delivery from "./Delivery";
import Contact from "./Contact";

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
    data: {
      product: staticProducts.find((p) => p.slug === slug) || null,
      source: "static",
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useDiscounts: () => ({ discounts: [] }),
  useNews: () => ({ data: [] }),
}));

function renderWithRouter(ui: React.ReactElement, initialEntries = ["/"]) {
  localStorage.setItem("language", "en");
  localStorage.setItem("languageSource", "manual");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <LanguageProvider>
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </QueryClientProvider>
    </LanguageProvider>
  );
}

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location-probe">{`${location.pathname}${location.search}`}</span>;
}

describe("manaku.uz storefront pages", () => {
  it("renders unified / page with header Catalogue panel, top product types, series shelf, All Models default left, and merged manufacturer info", () => {
    const { container } = renderWithRouter(
      <Routes>
        <Route path="/" element={<Catalog />} />
      </Routes>,
      ["/"]
    );

    // Slim header keeps logo, search box, phone, language switcher, and account/cart without Catalogue or Series buttons
    expect(screen.queryByRole("button", { name: /^Catalogue$/i })).toBeNull();
    expect(container.querySelector(".mk-megamenu")).toBeNull();
    expect(screen.getByRole("searchbox")).toBeInTheDocument();

    // Product types shelf at the top + Series shelf + Discounted Products shelf + All Products grid
    const typesHeading = screen.getByRole("heading", { level: 2, name: /Product Type/i });
    const seriesHeading = screen.getByRole("heading", { level: 2, name: /Series/i });
    const discountsHeading = screen.getByRole("heading", { level: 2, name: /Discounted Products/i });
    const catalogHeading = screen.getByRole("heading", { level: 1, name: /Furniture Catalogue/i });
    expect(typesHeading).toBeInTheDocument();
    expect(seriesHeading.compareDocumentPosition(discountsHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(discountsHeading.compareDocumentPosition(catalogHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Desks$/i })).toBeInTheDocument();
    expect(catalogHeading).toBeInTheDocument();

    // All Models is left-most and active by default; zero native selects or Recommended option
    const viewButtons = container.querySelectorAll(".catalog-view-switch button");
    expect(viewButtons[0].textContent).toMatch(/All Models/i);
    expect(viewButtons[0].className).toContain("is-active");
    expect(viewButtons[1].textContent).toMatch(/By Series/i);
    expect(screen.getAllByText(/Price on request/i).length).toBeGreaterThan(0);
    expect(container.querySelectorAll(".pcard").length).toBeGreaterThan(0);
    expect(container.querySelectorAll(".pcard__sku").length).toBe(0);
    expect(container.querySelectorAll(".pcard__cta").length).toBe(0);
    expect(screen.queryByText(/Made to order/i)).toBeNull();

    expect(container.querySelectorAll("select").length).toBe(0);
    expect(screen.getAllByRole("combobox").length).toBe(3); // Series + Room filters + Contact subject
    expect(screen.queryByText(/Recommended/i)).toBeNull();

    // Series custom dropdown opens cleanly
    const seriesCombo = screen.getByRole("combobox", { name: /^Series$/i });
    fireEvent.click(seriesCombo);
    expect(seriesCombo).toHaveAttribute("aria-expanded", "true");

    // Switch to By Series and verify smooth animated expand/collapse
    fireEvent.click(screen.getByRole("button", { name: /^By Series$/i }));
    expect(screen.getAllByText(/Open Series/i).length).toBeGreaterThan(0);
    const expandBtns = screen.getAllByRole("button", { name: /Show all models in series/i });
    fireEvent.click(expandBtns[0]);
    expect(container.querySelectorAll(".ik-expand-wrap.is-open").length).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: /^Collapse$/i }));
    expect(container.querySelectorAll(".ik-expand-wrap.is-open").length).toBe(0);

    // Merged showcase sections & request form validation
    expect(screen.getByText(/Industrial Manufacturing in Tashkent Since 2016/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Samarkand/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Fergana/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "РУ" }));
    expect(localStorage.getItem("language")).toBe("ru");
    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    expect(localStorage.getItem("language")).toBe("en");

    fireEvent.click(screen.getByRole("button", { name: /Submit Request/i }));
    expect(screen.getByText(/Please enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a contact phone number/i)).toBeInTheDocument();
  }, 20000); // renders the whole home page (banners, rails, 24 cards, forms) in jsdom

  it("redirects /showcase to / while preserving query params and ?lang= at the end", () => {
    function RedirectWithSearch() {
      const loc = useLocation();
      return <Navigate to={{ pathname: "/", search: loc.search }} replace />;
    }

    renderWithRouter(
      <>
        <LocationProbe />
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/showcase" element={<RedirectWithSearch />} />
        </Routes>
      </>,
      ["/showcase?lang=uz"]
    );

    expect(screen.getByTestId("location-probe").textContent).toBe("/?lang=uz");
  });

  it("auto-detects system language and appends ?lang= at the end of the URL", () => {
    const langSpy = vi.spyOn(navigator, "languages", "get").mockReturnValue(["ru-RU", "en-US"]);
    expect(detectSystemLanguage()).toBe("ru");
    expect(withLangAtEnd("?lang=en&group=alto", "uz")).toBe("group=alto&lang=uz");

    localStorage.clear();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <LanguageProvider>
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={["/?group=alto"]}>
            <LanguageUrlSync />
            <LocationProbe />
            <Routes>
              <Route path="/" element={<Catalog />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </LanguageProvider>
    );

    expect(screen.getByTestId("location-probe").textContent).toBe("/?group=alto&lang=ru");

    fireEvent.click(screen.getByRole("button", { name: "UZ" }));
    expect(screen.getByTestId("location-probe").textContent).toBe("/?group=alto&lang=uz");

    langSpy.mockRestore();
  });

  it("renders ArtVision series page with product type filters and price list toggle", () => {
    renderWithRouter(
      <Routes>
        <Route path="/series/:slug" element={<CollectionDetail />} />
      </Routes>,
      ["/series/art-vision"]
    );

    expect(screen.getByRole("heading", { level: 1, name: /ART VISION/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Specifications/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Available Configurations/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Price List$/i }));
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("renders product detail page with colour swatches, custom dimensions, warranty, Q&A, and updates SKU", () => {
    renderWithRouter(
      <Routes>
        <Route path="/product/:slug" element={<Product />} />
      </Routes>,
      ["/product/stol-ofisnyy-na-metal-karkase-art-vision-195"]
    );

    expect(screen.getAllByText(/OFF-AVS-TBL-L16-16516575/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/5 Core Laminate Finishes/i)).toBeInTheDocument();

    // Selecting another variant updates displayed SKU when available
    const variantRadios = screen.queryAllByRole("radio");
    if (variantRadios.length > 1) {
      const nextSku = variantRadios[1].getAttribute("value") || "";
      fireEvent.click(variantRadios[1]);
      if (nextSku) {
        expect(screen.getAllByText(new RegExp(nextSku, "i")).length).toBeGreaterThan(0);
      }
    }

    // Switch to combined two-tone mode
    fireEvent.click(screen.getByRole("button", { name: /Combined \(two-tone\)/i }));
    expect(screen.getByText(/Accent \/ Contrast Colour/i)).toBeInTheDocument();

    // Toggle custom dimensions -> impact notice appears
    fireEvent.click(screen.getByLabelText(/Custom dimensions or non-standard configuration/i));
    expect(screen.getByText(/may affect production lead time and final pricing/i)).toBeInTheDocument();

    // Switch to Customer Reviews tab -> transparent demo notice
    fireEvent.click(screen.getByRole("button", { name: /Customer Reviews/i }));
    expect(screen.getByText(/live review submission and server-side moderation are not connected/i)).toBeInTheDocument();
  });

  it("renders Corporate page without broken links in Footer", () => {
    const { container } = renderWithRouter(
      <>
        <Routes>
          <Route path="/corporate" element={<Corporate />} />
        </Routes>
        <Footer />
      </>,
      ["/corporate"]
    );

    expect(screen.getByRole("heading", { level: 3, name: /Direct Corporate Purchases/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /Tender Participation/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /Public Procurement/i })).toBeInTheDocument();

    const footerLinks = Array.from(container.querySelectorAll("footer a[href^='/']")).map((a) =>
      a.getAttribute("href")
    );
    const validPrefixes = [
      "/",
      "/catalog",
      "/category/",
      "/showcase",
      "/series",
      "/projects",
      "/corporate",
      "/delivery",
      "/about",
      "/contact",
      "/cart",
    ];
    for (const href of footerLinks) {
      expect(validPrefixes.some((p) => href === p || (p.endsWith("/") && href?.startsWith(p)) || href?.startsWith(`${p}#`))).toBe(true);
    }
  });

  it("renders Delivery & Payment and phone-first Contact pages", () => {
    renderWithRouter(
      <Routes>
        <Route path="/delivery" element={<Delivery />} />
      </Routes>,
      ["/delivery"]
    );

    expect(screen.getByText(/^Republic of Karakalpakstan$/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /Samarkand/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /Fergana/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 4, name: /^Payme$/i })).toBeInTheDocument();

    renderWithRouter(
      <Routes>
        <Route path="/contact" element={<Contact />} />
      </Routes>,
      ["/contact"]
    );

    const phoneLinks = screen.getAllByRole("link", { name: /\+998 95 521 50 50/i });
    expect(phoneLinks.some((a) => a.getAttribute("href") === "tel:+998955215050")).toBe(true);
  });
});
