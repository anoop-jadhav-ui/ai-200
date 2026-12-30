const http = require("node:http");
const { createHash, timingSafeEqual } = require("node:crypto");
const { readFile, realpath, stat } = require("node:fs/promises");
const path = require("node:path");
const zlib = require("node:zlib");
const { promisify } = require("node:util");

const brotliCompress = promisify(zlib.brotliCompress);
const gzipCompress = promisify(zlib.gzip);
const hash = (value) => createHash("sha256").update(value).digest("hex");
const MAX_BODY = 262144;
const MAX_PAGE_ITEMS = 50;
const STATIC_CACHE_BYTES = 64 * 1024 * 1024;
const MAX_DIGESTS = 4096;
const COMPRESSIBLE = new Set([".html", ".js", ".css", ".svg", ".json", ".webmanifest", ".md", ".txt"]);
const ETAG_SUFFIX = { identity: "", br: "-br", gzip: "-gz" };
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };

function easyAuth(request, env) {
  if (env.AUTH_MODE !== "appservice" || !env.WEBSITE_SITE_NAME || !env.ENTRA_CLIENT_ID) return null;
  const raw = request.headers["x-ms-client-principal"];
  if (typeof raw !== "string" || raw.length > 20000) return null;
  let principal;
  try { principal = JSON.parse(Buffer.from(raw, "base64").toString("utf8")); }
  catch { return null; }
  if (principal.auth_typ !== "aad" || !Array.isArray(principal.claims)) return null;
  const claim = (...names) => principal.claims.find((entry) => entry && names.includes(entry.typ))?.val;
  const tenant = claim("tid", "http://schemas.microsoft.com/identity/claims/tenantid");
  const object = claim("oid", "http://schemas.microsoft.com/identity/claims/objectidentifier");
  const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  if (typeof tenant !== "string" || typeof object !== "string" || !guid.test(tenant) || !guid.test(object)) return null;
  const name = claim("name", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name");
  const email = ["email", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
    "preferred_username", "upn", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/upn"]
    .map((type) => claim(type))
    .find((value) => typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(value));
  return { account: hash(`${tenant.toLowerCase()}:${object.toLowerCase()}`),
    displayName: typeof name === "string" ? name.slice(0, 100) : "Microsoft account", email: email ?? null };
}

async function studyMetadata(publicDir) {
  const data = (html, id) => JSON.parse(html.match(new RegExp(`<script type="application/json" id="${id}">([^<]+)</script>`))?.[1] || "null");
  const guideHtml = await readFile(path.join(publicDir, "02-study-guide.html"), "utf8");
  const pages = data(guideHtml, "study-library-data");
  const guide = data(guideHtml, "guide-learning-data");
  if (!pages?.pages || !guide?.lessons) throw new Error("Missing packaged study metadata.");
  return { pages, guide };
}

async function catalog(publicDir, metadata) {
  const library = require("../assets/study-library.js");
  const learning = require("../assets/guide-learning.js");
  const annotations = require("../assets/study-annotations.js");
  const { pages, guide } = metadata || await studyMetadata(publicDir);
  const lessonKeys = new Set(guide.lessons.map((lesson) => annotations.storageKey(lesson.id)));
  return (key, raw) => {
    if (typeof key !== "string" || !(key === library.KEY || key === learning.KEY || lessonKeys.has(key))) return false;
    if (raw === null) return true;
    if (typeof raw !== "string" || Buffer.byteLength(raw) > MAX_BODY - 4096) return false;
    try {
      if (key === library.KEY) library.decodeState(raw, pages.pages, pages.retiredPages);
      else if (key === learning.KEY) learning.decodeState(raw, guide.lessons);
      else annotations.decodeState(raw);
      return true;
    } catch (error) {
      if (error instanceof library.SavedDataError || error instanceof learning.LearningDataError
        || error instanceof annotations.AnnotationDataError) return false;
      throw error;
    }
  };
}

function cosmosStore(env) {
  const { CosmosClient } = require("@azure/cosmos");
  const { ManagedIdentityCredential } = require("@azure/identity");
  if (!env.COSMOS_ENDPOINT || !env.AZURE_CLIENT_ID) throw new Error("Managed-identity storage configuration is required.");
  const client = new CosmosClient({ endpoint: env.COSMOS_ENDPOINT,
    aadCredentials: new ManagedIdentityCredential({ clientId: env.AZURE_CLIENT_ID }) });
  return containerStore(client.database(env.COSMOS_DATABASE || "study").container(env.COSMOS_CONTAINER || "records"));
}

function containerStore(container) {
  return {
    async read(owner, key) {
      try { return (await container.item(hash(key), owner).read()).resource || null; }
      catch (error) { if (error.code === 404) return null; throw error; }
    },
    async list(owner, continuationToken, since) {
      const parameters = [{ name: "@owner", value: owner }];
      let query = "SELECT * FROM c WHERE c.owner = @owner";
      if (since !== undefined) {
        query += " AND c._ts >= @since";
        parameters.push({ name: "@since", value: since });
      }
      const result = await container.items.query({ query, parameters },
        { partitionKey: owner, maxItemCount: MAX_PAGE_ITEMS, continuationToken }).fetchNext();
      return { records: result.resources, continuation: result.continuationToken || null };
    },
    async write(owner, record, etag) {
      const document = { ...record, id: hash(record.key), owner };
      return etag === null ? (await container.items.create(document)).resource
        : (await container.item(document.id, owner).replace(document,
          { accessCondition: { type: "IfMatch", condition: etag } })).resource;
    },
  };
}

// Content digests and compressed representations of public files, keyed by
// path and size+mtime so a changed file never serves a stale validator or body.
function createStaticCache(limit = STATIC_CACHE_BYTES) {
  const digests = new Map();
  const variants = new Map();
  const pending = new Map();
  let bytes = 0;
  const variantKey = (file, signature, encoding) => `${file}\0${signature}\0${encoding}`;
  const drop = (key) => {
    const buffer = variants.get(key);
    if (buffer) { bytes -= buffer.length; variants.delete(key); }
  };
  const keep = (key, buffer) => {
    if (buffer.length > limit) return;
    drop(key);
    variants.set(key, buffer);
    bytes += buffer.length;
    for (const oldest of variants.keys()) {
      if (bytes <= limit) break;
      drop(oldest);
    }
  };
  const compress = (encoding, contents) => encoding === "br"
    ? brotliCompress(contents, { params: { [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT,
      [zlib.constants.BROTLI_PARAM_QUALITY]: 6, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: contents.length } })
    : gzipCompress(contents, { level: 9 });
  return {
    get bytes() { return bytes; },
    digest(file, signature) {
      const known = digests.get(file);
      return known?.signature === signature ? known.digest : undefined;
    },
    remember(file, signature, digest) {
      const previous = digests.get(file);
      if (previous && previous.signature !== signature) {
        for (const encoding of ["br", "gzip"]) drop(variantKey(file, previous.signature, encoding));
      } else if (!previous && digests.size >= MAX_DIGESTS) digests.delete(digests.keys().next().value);
      digests.set(file, { signature, digest });
    },
    async encode(file, signature, encoding, load) {
      const key = variantKey(file, signature, encoding);
      const cached = variants.get(key);
      if (cached) return cached;
      let work = pending.get(key);
      if (!work) {
        work = load().then((contents) => compress(encoding, contents)).then((buffer) => {
          keep(key, buffer);
          return buffer;
        }).finally(() => pending.delete(key));
        pending.set(key, work);
      }
      return work;
    },
  };
}

function negotiateEncoding(header) {
  if (typeof header !== "string") return "identity";
  const weights = new Map();
  for (const part of header.toLowerCase().split(",").slice(0, 16)) {
    const [name, ...parameters] = part.split(";").map((value) => value.trim());
    const weight = parameters.map((value) => value.match(/^q=(\d(?:\.\d{0,3})?)$/)).find(Boolean);
    weights.set(name, weight ? Number(weight[1]) : 1);
  }
  const accepted = (name) => (weights.get(name) ?? weights.get("*") ?? 0) > 0;
  return ["br", "gzip"].find(accepted) || "identity";
}

function matchesEtag(header, etag) {
  if (typeof header !== "string") return false;
  if (header.trim() === "*") return true;
  return header.split(",").some((candidate) => candidate.trim().replace(/^W\//, "") === etag);
}

const sameAccount = (supplied, actual) => {
  const left = Buffer.from(supplied);
  const right = Buffer.from(actual);
  return left.length === right.length && timingSafeEqual(left, right);
};

// Matches cookieExpiration in infra/modules/application.bicep, which still decides when a sign-in ends.
const LOGIN_MAX_AGE = 30 * 24 * 60 * 60;

// Easy Auth issues browser-session cookies, which an iOS Home Screen app drops when it closes.
function persistentLoginCookies(header = "") {
  return header.split(";").map((cookie) => cookie.trim())
    .filter((cookie) => /^AppServiceAuthSession\d*=[^\s,]+$/.test(cookie))
    .map((cookie) => `${cookie}; Path=/; Max-Age=${LOGIN_MAX_AGE}; Secure; HttpOnly; SameSite=Lax`);
}

function createApp({ publicDir, store, validate, origin, authenticate, authEnabled = true, mcp, log = console.error }) {
  const attempts = new Map();
  function rateLimit(account, response, send) {
    const now = Date.now();
    const rate = attempts.get(account);
    if (!rate || now - rate.start >= 60000) {
      for (const [key, value] of attempts) if (now - value.start >= 60000) attempts.delete(key);
      if (attempts.size >= 10000) { send(503, { error: "RETRY_LATER" }); return false; }
      attempts.set(account, { start: now, count: 1 });
    } else if (++rate.count > 240) {
      response.setHeader("Retry-After", "60");
      send(429, { error: "RETRY_LATER" });
      return false;
    }
    return true;
  }
  const handleMcp = mcp && require("./study-mcp.cjs").studyMcp({ origin, ...mcp, rateLimit, log });
  const staticCache = createStaticCache();
  const exposed = (record) => ({ key: record.key, raw: record.raw, etag: record._etag,
    operationId: record.operationId, updatedAt: record.updatedAt });
  const server = http.createServer(async (request, response) => {
    const send = (status, data) => {
      response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      response.end(JSON.stringify(data));
    };
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "same-origin");
    response.setHeader("Content-Security-Policy", "base-uri 'none'; object-src 'none'; frame-ancestors 'none'");
    try {
      const url = new URL(request.url, origin);
      if (url.pathname === "/healthz" && request.method === "GET") return send(200, { status: "ok" });
      if (handleMcp && await handleMcp(url, request, response, send)) return;
      if (url.pathname.startsWith("/api/")) {
        response.setHeader("Vary", "Cookie");
        if (mcp && (request.headers.authorization !== undefined || request.headers["x-zumo-auth"] !== undefined)) {
          return send(401, { error: "BROWSER_SESSION_REQUIRED" });
        }
        const user = authenticate(request);
        if (url.pathname === "/api/session" && request.method === "GET") {
          const cookies = user ? persistentLoginCookies(request.headers.cookie) : [];
          if (cookies.length) response.setHeader("Set-Cookie", cookies);
          return send(200, { enabled: authEnabled, account: user?.account || null,
            displayName: user?.displayName || null, email: user?.email ?? null });
        }
        if (!user) return send(401, { error: "SIGN_IN_REQUIRED" });
        const validationOnly = url.pathname === "/api/records/validate";
        if (url.pathname !== "/api/records" && !validationOnly) return send(404, { error: "NOT_FOUND" });
        const account = request.headers["x-ai200-account"];
        if (!account) return send(428, { error: "ACCOUNT_REQUIRED" });
        if (!sameAccount(account, user.account)) return send(409, { error: "ACCOUNT_CHANGED" });
        if (!rateLimit(user.account, response, send)) return;
        if (request.method === "GET" && !validationOnly) {
          const token = url.searchParams.get("continuation") || undefined;
          if (token && token.length > 16000) return send(400, { error: "INVALID_CONTINUATION" });
          const cursor = url.searchParams.get("since");
          const seconds = Math.floor(Date.now() / 1000);
          if (cursor !== null && (!/^\d{1,12}$/.test(cursor) || Number(cursor) > seconds + 60)) {
            return send(400, { error: "INVALID_CURSOR" });
          }
          const page = await store.list(user.account, token, cursor === null ? undefined : Number(cursor));
          return send(200, { records: page.records.map(exposed), continuation: page.continuation,
            cursor: Math.max(0, seconds - 10) });
        }
        if (request.method !== (validationOnly ? "POST" : "PUT")) return send(405, { error: "METHOD_NOT_ALLOWED" });
        if (request.headers.origin !== origin || request.headers["x-ai200-csrf"] !== "1") {
          return send(403, { error: "ORIGIN_REQUIRED" });
        }
        if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
          return send(415, { error: "JSON_REQUIRED" });
        }
        const chunks = [];
        let length = 0;
        for await (const chunk of request) {
          length += chunk.length;
          if (length > MAX_BODY) return send(413, { error: "RECORD_TOO_LARGE" });
          chunks.push(chunk);
        }
        let input;
        try { input = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
        catch { return send(400, { error: "INVALID_RECORD" }); }
        if (!input || Object.keys(input).some((key) => !["key", "raw", "operationId"].includes(key))
          || typeof input.operationId !== "string"
          || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(input.operationId)
          || !validate(input.key, input.raw)) return send(400, { error: "INVALID_RECORD" });
        if (validationOnly) return send(200, { valid: true });
        const etagHeader = request.headers["if-match"];
        if (typeof etagHeader !== "string" || etagHeader.length > 200) return send(428, { error: "VERSION_REQUIRED" });
        const etag = etagHeader === "new" ? null : etagHeader;
        const previous = await store.read(user.account, input.key);
        if (previous?.operationId === input.operationId) {
          return previous.raw === input.raw ? send(200, exposed(previous)) : send(400, { error: "OPERATION_REUSED" });
        }
        if ((previous?._etag || null) !== etag) return send(409, { error: "CONFLICT", record: previous ? exposed(previous) : null });
        try {
          const saved = await store.write(user.account, { ...input, updatedAt: Date.now() }, etag);
          return send(200, exposed(saved));
        } catch (error) {
          if (error.code !== 409 && error.code !== 412) throw error;
          const latest = await store.read(user.account, input.key);
          return send(409, { error: "CONFLICT", record: latest ? exposed(latest) : null });
        }
      }
      if (!["GET", "HEAD"].includes(request.method)) return send(405, { error: "METHOD_NOT_ALLOWED" });
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); }
      catch { return send(400, { error: "INVALID_PATH" }); }
      const file = path.resolve(publicDir, `.${pathname === "/" ? "/index.html" : pathname}`);
      const root = await realpath(publicDir);
      let resolved;
      try { resolved = await realpath(file); }
      catch (error) { if (error.code === "ENOENT" || error.code === "ENOTDIR") return send(404, { error: "NOT_FOUND" }); throw error; }
      if (!resolved.startsWith(`${root}${path.sep}`) || !MIME[path.extname(resolved)]) return send(404, { error: "NOT_FOUND" });
      const stats = await stat(resolved);
      if (!stats.isFile()) return send(404, { error: "NOT_FOUND" });
      const extension = path.extname(resolved);
      const signature = `${stats.size}:${stats.mtimeMs}`;
      let contents;
      let digest = staticCache.digest(resolved, signature);
      if (!digest) {
        contents = await readFile(resolved);
        digest = hash(contents);
        staticCache.remember(resolved, signature, digest);
      }
      const encoding = COMPRESSIBLE.has(extension) ? negotiateEncoding(request.headers["accept-encoding"]) : "identity";
      const etag = `"${digest.slice(0, 32)}${ETAG_SUFFIX[encoding]}"`;
      const version = url.searchParams.get("v");
      const underAssets = path.relative(root, resolved).split(path.sep)[0] === "assets";
      const immutable = underAssets && extension !== ".html" && /^[a-f0-9]{12}$/.test(version || "")
        && version === digest.slice(0, 12);
      const headers = { "Content-Type": MIME[extension],
        "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
        ETag: etag, "Last-Modified": stats.mtime.toUTCString(), Vary: "Accept-Encoding" };
      if (matchesEtag(request.headers["if-none-match"], etag)) {
        response.writeHead(304, headers);
        return response.end();
      }
      const load = async () => contents || readFile(resolved);
      const body = encoding === "identity" ? await load()
        : await staticCache.encode(resolved, signature, encoding, load);
      if (encoding !== "identity") headers["Content-Encoding"] = encoding;
      headers["Content-Length"] = body.length;
      response.writeHead(200, headers);
      response.end(request.method === "HEAD" ? undefined : body);
    } catch {
      log(JSON.stringify({ event: "request_failed", code: "SERVICE_UNAVAILABLE" }));
      if (!response.headersSent) send(503, { error: "SERVICE_UNAVAILABLE" });
      else response.end();
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  return server;
}

async function start(env = process.env) {
  const publicDir = path.resolve(__dirname, "..", env.PUBLIC_DIRECTORY || "public");
  const origin = env.PUBLIC_ORIGIN;
  if (!origin || new URL(origin).origin !== origin) throw new Error("PUBLIC_ORIGIN must be an exact origin.");
  const authEnabled = env.AUTH_MODE === "appservice" && Boolean(env.ENTRA_CLIENT_ID) && Boolean(env.WEBSITE_SITE_NAME);
  const metadata = await studyMetadata(publicDir);
  const validate = await catalog(publicDir, metadata);
  const store = cosmosStore(env);
  let mcp;
  if (env.STUDY_MCP_ENABLED === "true") {
    if (!authEnabled) throw new Error("Study MCP requires App Service authentication.");
    const { entraAccess, studyTools } = require("./study-mcp.cjs");
    const access = await entraAccess({ tenant: env.STUDY_MCP_TENANT_ID, audience: env.STUDY_MCP_API_CLIENT_ID,
      client: env.STUDY_MCP_ALLOWED_CLIENT_ID, browserAudience: env.ENTRA_CLIENT_ID, origin });
    const references = new Map();
    for (const lesson of metadata.guide.lessons) {
      const html = await readFile(path.join(publicDir, lesson.path), "utf8");
      for (const [, url] of html.matchAll(/class="source-attribution"><strong>Microsoft Learn<\/strong> · <a href="(https:\/\/learn\.microsoft\.com\/[^"]+)"/g)) {
        if (!references.has(url)) references.set(url, { title: `Microsoft Learn: ${lesson.title}`, url });
      }
    }
    references.set("https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200",
      { title: "Microsoft Learn: AI-200 exam study guide and measured skills", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200" });
    mcp = { access, tools: studyTools({ ...metadata, origin, store, references: [...references.values()] }) };
  }
  const server = createApp({ publicDir, origin, validate, store, authEnabled, mcp,
    authenticate: (request) => easyAuth(request, env) });
  const port = Number(env.PORT || 8080);
  server.listen(port, "0.0.0.0", () => console.log(JSON.stringify({ event: "listening", port })));
  for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, () => server.close());
  return server;
}

if (require.main === module) start().catch(() => {
  console.error(JSON.stringify({ event: "startup_failed", code: "CONFIGURATION_OR_STORAGE_ERROR" }));
  process.exitCode = 1;
});

module.exports = { createApp, createStaticCache, containerStore, easyAuth, catalog, start };
