const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { build } = require(path.join(__dirname, "..", "scripts", "build-static.cjs"));

function fixture(run) {
  const root = mkdtempSync(path.join(os.tmpdir(), "ai200-static-build-"));
  try {
    const pages = path.join(root, ".build", "pages");
    mkdirSync(pages, { recursive: true });
    writeFileSync(path.join(root, ".build", "html-conversion-manifest.json"),
      JSON.stringify({ outputs: { "guide.md": "index.html" }, extra_outputs: ["guide.html"] }));
    mkdirSync(path.join(root, "assets", "diagrams"), { recursive: true });
    writeFileSync(path.join(pages, "index.html"), '<a href="guide.html">Guide</a>');
    writeFileSync(path.join(pages, "guide.html"), '<img src="assets/diagrams/flow.svg">');
    writeFileSync(path.join(root, "assets", "diagrams", "flow.svg"), "<svg/>");
    writeFileSync(path.join(root, "assets", "study-pack.css"), "body { margin: 0; }");
    writeFileSync(path.join(root, "assets", "study-icon-180.png"), "Touch icon fixture");
    writeFileSync(path.join(root, "study-worker.js"), "// Study worker fixture");
    run(root, pages);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("publishes only HTML pages and public assets, preserving relative paths", () => {
  fixture((root, pages) => {
    writeFileSync(path.join(root, "README.md"), "Source documentation");
    writeFileSync(path.join(root, ".env"), "FIXTURE_ONLY=not-a-real-credential");
    writeFileSync(path.join(root, "assets", "LICENSE"), "Fixture license");
    writeFileSync(path.join(pages, "index.html"), '<a href="assets/LICENSE">License</a>');
    mkdirSync(path.join(root, "tests"));
    build(root);
    const output = path.join(root, "dist");
    assert.deepEqual(readdirSync(output).sort(), ["apple-touch-icon.png", "assets", "guide.html", "index.html", "study-worker.js"]);
    assert.deepEqual(readFileSync(path.join(output, "apple-touch-icon.png")),
      readFileSync(path.join(output, "assets", "study-icon-180.png")));
    const [packLine, worker] = readFileSync(path.join(output, "study-worker.js"), "utf8").split("\n");
    const pack = JSON.parse(packLine.slice("self.studyOfflinePack = ".length, -1));
    assert.equal(worker, "// Study worker fixture");
    const digest = createHash("sha256").update("<svg/>").digest("hex").slice(0, 12);
    assert.deepEqual(pack.files.map(([url]) => url), ["./", `assets/diagrams/flow.svg?v=${digest}`, "guide.html"]);
    for (const [url, integrity] of pack.files) {
      const file = url === "./" ? "index.html" : url.split("?")[0];
      assert.equal(integrity, `sha256-${createHash("sha256").update(readFileSync(path.join(output, file))).digest("base64")}`);
    }
    assert.equal(readFileSync(path.join(output, "guide.html"), "utf8"), `<img src="assets/diagrams/flow.svg?v=${digest}">`);
    assert.equal(readFileSync(path.join(output, "assets", "diagrams", "flow.svg"), "utf8"), "<svg/>");
    assert.equal(readFileSync(path.join(output, "assets", "study-pack.css"), "utf8"), "body { margin: 0; }");
  });

});

test("refreshes deployed asset hashes after a script changes without rewriting source or code examples", () => {
  fixture((root, pages) => {
    const source = '<script src="assets/app.js?v=000000000000" defer></script><pre>&lt;img src="assets/not-a-real-file.svg"&gt;</pre>';
    writeFileSync(path.join(pages, "index.html"), source);
    writeFileSync(path.join(root, "assets", "app.js"), "window.version = 2;");
    build(root);
    const digest = createHash("sha256").update("window.version = 2;").digest("hex").slice(0, 12);
    const deployed = readFileSync(path.join(root, "dist", "index.html"), "utf8");
    assert.ok(deployed.includes(`assets/app.js?v=${digest}`));
    assert.ok(deployed.includes('<pre>&lt;img src="assets/not-a-real-file.svg"&gt;</pre>'));
    assert.equal(readFileSync(path.join(pages, "index.html"), "utf8"), source);
  });

  test("routes hosted homepage links to the directory without rewriting legacy deep links", () => {
    fixture((root, pages) => {
      const deepLink = '<a href="02-study-guide.html?resume=1#python">Resume</a>';
      const legacy = '<a href="02-study-guide.html">Study guide</a>';
      const source = `${legacy}${deepLink}`;
      writeFileSync(path.join(pages, "guide.html"), source);
      build(root);
      assert.equal(readFileSync(path.join(root, "dist", "guide.html"), "utf8"), `<a href="./">Study guide</a>${deepLink}`);
      assert.equal(readFileSync(path.join(pages, "guide.html"), "utf8"), source);
    });
  });
});

test("publishes only pages from the latest render manifest, not stale or root HTML", () => {
  fixture((root, pages) => {
    build(root);
    writeFileSync(path.join(root, "dist", "stale.html"), "Old generated page");
    writeFileSync(path.join(pages, "stale.html"), "Page no longer in the manifest");
    writeFileSync(path.join(root, "index.html"), "Legacy root page");
    build(root);
    assert.equal(existsSync(path.join(root, "dist", "stale.html")), false);
    assert.equal(readFileSync(path.join(root, "dist", "index.html"), "utf8"), '<a href="guide.html">Guide</a>');
    assert.equal(readFileSync(path.join(root, "index.html"), "utf8"), "Legacy root page");
  });
});

test("reports missing source inputs before changing an existing build", () => {
  fixture((root, pages) => {
    build(root);
    rmSync(path.join(pages, "index.html"));
    assert.throws(() => build(root), { code: "ENOENT", path: path.join(pages, "index.html") });
    assert.equal(existsSync(path.join(root, "dist", "index.html")), true);
  });
});

test("keeps the previous build when a referenced public asset is missing", () => {
  fixture((root) => {
    build(root);
    const previous = readFileSync(path.join(root, "dist", "guide.html"), "utf8");
    rmSync(path.join(root, "assets", "diagrams", "flow.svg"));
    assert.throws(() => build(root), /ENOENT/);
    assert.equal(readFileSync(path.join(root, "dist", "guide.html"), "utf8"), previous);
  });
});

test("preserves the rendered release version in the offline page", () => {
  fixture((root, pages) => {
    const source = "<span data-app-version>1.2.3</span>";
    writeFileSync(path.join(pages, "index.html"), source);
    build(root);
    const output = path.join(root, "dist");
    assert.equal(readFileSync(path.join(output, "index.html"), "utf8"), source);
    const [packLine] = readFileSync(path.join(output, "study-worker.js"), "utf8").split("\n");
    const pack = JSON.parse(packLine.slice("self.studyOfflinePack = ".length, -1));
    assert.equal(new Map(pack.files).get("./"), `sha256-${createHash("sha256").update(source).digest("base64")}`);
  });
});
