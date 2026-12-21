const { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const path = require("node:path");

function build(root = path.resolve(__dirname, ".."), commit = process.env.APP_BUILD_SHA || process.env.VERCEL_GIT_COMMIT_SHA) {
  const pages = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => entry.name).sort();
  const assets = path.join(root, "assets");
  if (!pages.includes("index.html") || !existsSync(assets) || !statSync(assets).isDirectory()) {
    throw new Error("Static build requires index.html and an assets directory.");
  }
  if (commit && !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(commit)) {
    throw new Error("App build commit must be a full Git SHA.");
  }

  const hashes = new Map();
  const offlineFiles = new Map();
  let offlineBytes = 0;
  function includeOffline(url, bytes, digest) {
    if (offlineFiles.has(url)) return;
    offlineBytes += bytes;
    offlineFiles.set(url, `sha256-${digest.toString("base64")}`);
  }
  const workerScript = readFileSync(path.join(root, "study-worker.js"));
  const touchIcon = readFileSync(path.join(assets, "study-icon-180.png"));
  const documents = pages.map((page) => {
    const html = readFileSync(path.join(root, page), "utf8").replace(/<(?:a|img|link|script)\b[^>]*>/gi, (tag) => {
      const anchor = /^<a\s/i.test(tag);
      // Hosted pages use the directory URL; file-based pages keep filename links.
      if (anchor) tag = tag.replace(/(\s)href="02-study-guide\.html"/, '$1href="./"');
      return tag.replace(/\b(src|href)="(assets\/[^"?#]+)(?:\?v=[a-f0-9]{12})?"/g, (_, attribute, target) => {
        const file = path.resolve(root, decodeURIComponent(target));
        const relative = path.relative(assets, file);
        if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
          throw new Error(`Public asset leaves the assets directory: ${target}`);
        }
        if (!hashes.has(file)) {
          const content = readFileSync(file);
          hashes.set(file, { bytes: content.length, digest: createHash("sha256").update(content).digest() });
        }
        const { bytes, digest } = hashes.get(file);
        const url = `${target}?v=${digest.toString("hex").slice(0, 12)}`;
        if (!anchor) includeOffline(url, bytes, digest);
        return `${attribute}="${url}"`;
      });
    });
    return [page, html];
  });
  const buildId = commit ? commit.slice(0, 7).toLowerCase() : createHash("sha256")
    .update(workerScript).update(JSON.stringify([...offlineFiles])).update(JSON.stringify(documents)).digest("hex").slice(0, 7);
  for (const document of documents) {
    const [page, source] = document;
    const html = source.replace("<span data-app-build>Local source</span>", `<span data-app-build>Build ${buildId}</span>`);
    document[1] = html;
    includeOffline(page === "index.html" ? "./" : page, Buffer.byteLength(html), createHash("sha256").update(html).digest());
  }
  const files = [...offlineFiles].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  const revision = createHash("sha256").update(JSON.stringify(files)).digest("hex").slice(0, 16);
  const output = path.join(root, "dist");
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output);
  for (const [page, html] of documents) writeFileSync(path.join(output, page), html, "utf8");
  cpSync(assets, path.join(output, "assets"), { recursive: true });
  writeFileSync(path.join(output, "apple-touch-icon.png"), touchIcon);
  writeFileSync(path.join(output, "study-worker.js"),
    `self.studyOfflinePack = ${JSON.stringify({ revision, bytes: offlineBytes, files })};\n${workerScript}`);
  console.log(`Built ${pages.length} HTML pages, their assets, and the study worker in dist.`);
}

if (require.main === module) build();

module.exports = { build };
