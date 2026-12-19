const { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const path = require("node:path");

function build(root = path.resolve(__dirname, "..")) {
  const pages = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => entry.name).sort();
  const assets = path.join(root, "assets");
  if (!pages.includes("index.html") || !existsSync(assets) || !statSync(assets).isDirectory()) {
    throw new Error("Static build requires index.html and an assets directory.");
  }

  const hashes = new Map();
  const workerScript = readFileSync(path.join(root, "study-worker.js"));
  const documents = pages.map((page) => {
    const html = readFileSync(path.join(root, page), "utf8").replace(/<(?:a|img|link|script)\b[^>]*>/gi, (tag) => {
      // Hosted pages use the directory URL; file-based pages keep filename links.
      if (/^<a\s/i.test(tag)) tag = tag.replace(/(\s)href="02-study-guide\.html"/, '$1href="./"');
      return tag.replace(/\b(src|href)="(assets\/[^"?#]+)(?:\?v=[a-f0-9]{12})?"/g, (_, attribute, target) => {
        const file = path.resolve(root, decodeURIComponent(target));
        const relative = path.relative(assets, file);
        if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
          throw new Error(`Public asset leaves the assets directory: ${target}`);
        }
        if (!hashes.has(file)) hashes.set(file, createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 12));
        return `${attribute}="${target}?v=${hashes.get(file)}"`;
      });
    });
    return [page, html];
  });
  const output = path.join(root, "dist");
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output);
  for (const [page, html] of documents) writeFileSync(path.join(output, page), html, "utf8");
  cpSync(assets, path.join(output, "assets"), { recursive: true });
  writeFileSync(path.join(output, "study-worker.js"), workerScript);
  console.log(`Built ${pages.length} HTML pages, their assets, and the study worker in dist.`);
}

if (require.main === module) build();

module.exports = { build };
