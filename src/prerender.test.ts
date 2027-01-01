// Every address of the site has a page file or a rule on the server, and its own head tags.
import { existsSync, readFileSync } from "node:fs";
import { loadStaticProducts } from "@/data/staticCatalog";
import type { Collection } from "@/lib/api";
import { firstPicture, listPages, renderPage, renderSitemap } from "@/prerender";

const read = (file: string) => readFileSync(file, "utf8");
const template = read("index.html");
const pages = listPages();
const page = (path: string) => pages.find((p) => p.path === path)!;
const routes = [...read("src/App.tsx").matchAll(/path: "([^"]+)"/g)].map((match) => match[1]).filter((path) => path !== "*");

describe("pages for search engines and link previews", () => {
  it("covers every address of the app", () => {
    expect(routes.length).toBeGreaterThan(25);
    const paths = new Set(pages.map((p) => p.path));
    expect(paths.size).toBe(pages.length);
    expect(routes.filter((path) => !path.includes(":") && !paths.has(path))).toEqual([]);

    // Addresses with a parameter: known ones are files, the rest is opened by the app.
    const nginx = new RegExp(read("nginx.conf").match(/location ~ (\^\/\([^{]+?) \{/)![1]);
    const netlify = [...read("netlify.toml").matchAll(/^\s*from = "([^"]+)\/\*"\n\s*to = "\/index\.html"\n\s*status = 200/gm)].map((m) => m[1]);
    for (const route of routes.filter((path) => path.includes(":"))) {
      if (route === "/category/:slug") continue; // all of them are known at build time
      expect(nginx.test(route), `nginx.conf: ${route}`).toBe(true);
      expect(netlify.some((prefix) => route.startsWith(`${prefix}/`)), `netlify.toml: ${route}`).toBe(true);
    }
  });

  it("gives every page its own title and description", () => {
    const listed = pages.filter((p) => p.listed);
    expect(listed.length).toBeGreaterThan(300);
    for (const p of pages) {
      expect(p.title, p.path).not.toMatch(/^$|undefined|\b(seo|catalog|product)\.[a-z]/);
      expect(p.description, p.path).not.toMatch(/^$|undefined|\b(seo|catalog|product)\.[a-z]/);
    }
    expect(page("/category/desks").title).toBe("Столы | Manaku");
    expect(page("/series/ueclid").title).toMatch(/^EUCLID — /);
    expect(page("/warranty").url).toBe(page("/delivery").url);
    expect(page("/").title).not.toBe(page("/catalog").title);
  });

  it("writes the head tags of the page into index.html", () => {
    const html = renderPage(template, {
      path: "/product/desk",
      url: "https://manaku.uz/product/desk",
      title: 'Стол "Альто" <1600> & Co',
      description: "$& $1",
      image: "https://api.example.uz/uploads/desk.webp",
      listed: true,
    });
    expect(html).toContain("<title>Стол &quot;Альто&quot; &lt;1600&gt; &amp; Co</title>");
    expect(html).toContain('<meta name="description" content="$&amp; $1" />');
    expect(html).toContain('<link rel="canonical" href="https://manaku.uz/product/desk" />');
    expect(html).toContain('<meta property="og:image" content="https://api.example.uz/uploads/desk.webp" />');
    expect(html).not.toContain("og:image:width");
    expect(html.match(/<title>/g)).toHaveLength(1);
  });

  it("writes the first picture into the page, so that it does not wait for the app", () => {
    const built = ["desktop-1600-AbCd_123.webp", "phone-1300-AbCd-123.webp", "wide-desks-12345678.webp", "head-desks-12345678.webp"];
    const root = (path: string) => renderPage(template, page(path), built).match(/<div id="root"><\/div>(.*)/)![1];
    expect(root("/")).toContain('src="/assets/desktop-1600-AbCd_123.webp"');
    expect(root("/")).toContain('<source media="(max-aspect-ratio: 85/100)" srcset="/assets/phone-1300-AbCd-123.webp">');
    expect(root("/category/desks")).toContain("/assets/wide-desks-12345678.webp");
    expect(root("/category/desks")).toContain('data-pigment="teal"');
    expect(root("/contact")).toBe("");
    // index.html is also shown for a product added after the build: the picture of the home page is not for it.
    expect(root("/")).toContain('location.pathname==="/"||');
    expect(root("/category/desks")).not.toContain("<script>");
    // A file named here must exist.
    const first = pages.flatMap((p) => firstPicture(p.path) ?? []).flatMap(({ wide, tall }) => [wide, tall]);
    expect(first.length).toBeGreaterThan(30);
    for (const file of first) {
      const folder = /^(desktop|phone)-/.test(file) ? "hero" : "rooms";
      expect(existsSync(`src/assets/${folder}/${file}.webp`), file).toBe(true);
    }
  });

  it("keeps personal pages and second addresses out of search", () => {
    for (const path of ["/cart", "/checkout", "/account", "/admin", "/login"]) {
      expect(renderPage(template, page(path)), path).toContain('<meta name="robots" content="noindex" />');
    }
    const sitemap = renderSitemap(pages);
    for (const path of ["/cart", "/admin", "/warranty", "/projects", "/profile"]) expect(sitemap).not.toContain(`uz${path}<`);
    for (const path of ["/", "/catalog", "/rooms", "/series", "/category/beds", "/series/alto"]) expect(sitemap).toContain(`uz${path}<`);
  });

  it("does not call the home page the canonical address of an unknown one", () => {
    // index.html answers for products added after the build.
    expect(renderPage(template, page("/"))).not.toContain("canonical");
  });

  it("follows the admin panel: new series, hidden series and products, uploaded photos", () => {
    const [first, second, ...rest] = loadStaticProducts();
    const live = listPages({
      products: [
        { ...first, collections: ["loft-line"], images: [{ url: "/uploads/a.webp", public_id: "a" }], updatedAt: "2026-12-30T10:00:00Z" },
        { ...second, isActive: false },
        ...rest,
      ],
      collections: [
        { _id: "1", name: "loft-line", displayName: "Loft Line", isActive: true },
        { _id: "2", name: "alto", displayName: "ALTO", isActive: false },
      ] as Collection[],
    });
    const at = (path: string) => live.find((p) => p.path === path);
    expect(at("/series/loft-line")?.title).toMatch(/^Loft Line/);
    expect(at("/series/alto")).toBeUndefined();
    expect(at(`/product/${second.slug}`)).toBeUndefined();
    expect(at(`/product/${first.slug}`)).toMatchObject({ image: "https://manaku.uz/uploads/a.webp" });
    expect(at(`/product/${first.slug}`)?.title).toContain("Loft Line");
    expect(renderSitemap(live)).toContain("<lastmod>2026-12-30</lastmod>");
  });
});
