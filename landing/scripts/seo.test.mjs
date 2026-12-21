import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";
import { PAGE_SEO, SITE_URL, normalizePath } from "../src/seo.js";

for (const [path, page] of Object.entries(PAGE_SEO)) {
  test(`metadata estática de ${path}`, async () => {
    const relative = path === "/" ? "index.html" : `${path.slice(1)}/index.html`;
    const html = await readFile(new URL(`../dist/${relative}`, import.meta.url), "utf8");
    const canonical = path === "/" ? SITE_URL : SITE_URL + path;
    assert.ok(html.includes(`<title>${page.title}</title>`));
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`));
    assert.ok(html.includes(`<meta property="og:url" content="${canonical}"`));
    assert.ok(html.includes(`<meta name="description" content="${page.description}"`));
  });
}
test("las rutas con barra final mantienen la misma página", () => {
  assert.equal(normalizePath("/tecnica/"), "/tecnica");
  assert.equal(normalizePath("/empezar/"), "/empezar");
});
