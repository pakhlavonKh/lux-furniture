// scripts/prerender.mjs — runs after `vite build` (npm run build).
//
// The site is a single-page app: without this step every address answers with the same HTML, and
// neither search engines nor link previews can tell one page from another. The script writes
// dist/<path>.html for every known page, plus sitemap.xml and its address in robots.txt.
// The pages are listed in src/prerender.ts.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, loadEnv } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const apiUrl = (loadEnv("production", root).VITE_API_URL || "").replace(/\/+$/, "");

async function fromApi(address) {
  const response = await fetch(`${apiUrl}${address}`, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${address}: ${response.status}`);
  return (await response.json()).data;
}

/** Live products and series, or undefined when the API is not configured or does not answer. */
async function loadCatalogue() {
  if (!apiUrl) return undefined;
  try {
    const [products, collections] = await Promise.all([
      fromApi("/api/products?active=true"),
      fromApi("/api/collections"),
    ]);
    if (products?.length > 0) return { products, collections };
    console.warn("prerender: the API has no products, using the bundled catalogue");
  } catch (error) {
    console.warn(`prerender: the API is not available (${error.message}), using the bundled catalogue`);
  }
  return undefined;
}

process.env.NODE_ENV = "production";
const vite = await createServer({
  root,
  mode: "production",
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});

try {
  const { listPages, renderPage, renderSitemap, sitemapUrl } = await vite.ssrLoadModule("/src/prerender.ts");
  const template = await readFile(path.join(dist, "index.html"), "utf8");
  const assets = await readdir(path.join(dist, "assets"));
  const pages = listPages(await loadCatalogue());

  await Promise.all(
    pages.map(async (page) => {
      const file = path.join(dist, page.path === "/" ? "index.html" : `${page.path}.html`);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, renderPage(template, page, assets));
    })
  );
  await writeFile(path.join(dist, "sitemap.xml"), renderSitemap(pages));
  const robots = await readFile(path.join(root, "public/robots.txt"), "utf8");
  await writeFile(path.join(dist, "robots.txt"), `${robots.trimEnd()}\n\nSitemap: ${sitemapUrl}\n`);

  console.log(`prerender: ${pages.length} pages, ${pages.filter((page) => page.listed).length} in sitemap.xml`);
} finally {
  await vite.close();
}
