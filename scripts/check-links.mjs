// Checks that every internal link, image and #section in dist/ exists.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = "dist";
const pages = readdirSync(root, { recursive: true }).filter((file) => file.endsWith(".html"));
const ids = new Map();
const problems = [];

function idsIn(file) {
  if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
  return ids.get(file);
}

for (const page of pages) {
  const address = `/${page.replaceAll("\\", "/").replace(/index\.html$/, "")}`;
  const html = readFileSync(join(root, page), "utf8");

  for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(link, `https://jakereck.com${address}`);
    if (url.origin !== "https://jakereck.com") continue;

    const path = decodeURIComponent(url.pathname);
    const file = join(root, path.endsWith("/") ? `${path}index.html` : path);
    if (!existsSync(file)) problems.push(`${address} links to ${link}, which doesn't exist`);
    else if (url.hash && !idsIn(file).has(decodeURIComponent(url.hash.slice(1)))) problems.push(`${address} links to ${link}, but that section doesn't exist`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Links OK on ${pages.length} pages`);
