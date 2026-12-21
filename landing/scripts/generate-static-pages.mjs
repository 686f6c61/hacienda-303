import { mkdir, readFile, writeFile } from "node:fs/promises";
import { PAGE_SEO, SITE_URL } from "../src/seo.js";

const distDirectory = new URL("../dist/", import.meta.url);
const source = await readFile(new URL("index.html", distDirectory), "utf8");

function replaceAttribute(html, selector, attribute, value) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `(<meta ${escapedSelector} [^>]*${attribute}=")[^"]*(")`,
  );
  return html.replace(pattern, `$1${value}$2`);
}

for (const [path, page] of Object.entries(PAGE_SEO)) {
  const url = path === "/" ? SITE_URL : SITE_URL + path;
  let html = source
    .replace(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`)
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${url}" />`,
    );

  html = replaceAttribute(html, 'name="description"', "content", page.description);
  html = replaceAttribute(html, 'property="og:title"', "content", page.title);
  html = replaceAttribute(html, 'property="og:description"', "content", page.description);
  html = replaceAttribute(html, 'property="og:url"', "content", url);
  html = replaceAttribute(html, 'name="twitter:title"', "content", page.title);
  html = replaceAttribute(html, 'name="twitter:description"', "content", page.description);

  const targetDirectory = new URL(path.slice(1) + (path === "/" ? "" : "/"), distDirectory);
  await mkdir(targetDirectory, { recursive: true });
  await writeFile(new URL("index.html", targetDirectory), html);
}
