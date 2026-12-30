const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash, randomUUID } = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");
const { once } = require("node:events");
const { createApp, createStaticCache, containerStore, easyAuth, catalog } = require("../server/app.cjs");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "dist");
const readingKey = "ai200.reading.v1";
const empty = JSON.stringify({ schema: 1, bookmarks: [], positions: {}, lastPage: null });
const envelope = (key = readingKey, raw = empty) => ({ key, raw, operationId: randomUUID() });
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

async function fixture(t) {
  const entries = new Map();
  const logs = [];
  const calls = { read: 0, write: 0, list: [] };
  let version = 0;
  const store = {
    async read(owner, key) { calls.read += 1; return entries.get(`${owner}:${key}`) || null; },
    async list(owner, continuation, since) {
      calls.list.push({ owner, continuation, since });
      return { records: [...entries.values()].filter((item) => item.owner === owner
        && (since === undefined || item._ts >= since)), continuation: null };
    },
    async write(owner, record, etag) {
      calls.write += 1;
      const current = entries.get(`${owner}:${record.key}`);
      if ((current?._etag || null) !== etag) throw Object.assign(new Error("Race"), { code: 412 });
      const saved = { ...record, owner, _etag: `"v${++version}"`, _ts: 1000 + version };
      entries.set(`${owner}:${record.key}`, saved);
      return saved;
    },
  };
  const server = createApp({ publicDir, store, validate: await catalog(publicDir),
    origin: "https://study.example", log: (event) => logs.push(event),
    authenticate: (request) => ["a", "b"].includes(request.headers.cookie)
      ? { account: request.headers.cookie, displayName: "Synthetic account", email: `${request.headers.cookie}@example.test` } : null });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }));
  const request = (route, options = {}) => fetch(`http://127.0.0.1:${server.address().port}${route}`, options);
  const merge = (base, extra) => Object.fromEntries(Object.entries({ ...base, ...extra }).filter(([, value]) => value !== null));
  const read = (owner = "a", query = "", headers = {}) => request(`/api/records${query}`, {
    headers: merge({ Cookie: owner, "X-AI200-Account": owner }, headers) });
  const put = (input, owner = "a", etag = "new", headers = {}) => request("/api/records", {
    method: "PUT", headers: merge({ Cookie: owner, "X-AI200-Account": owner, Origin: "https://study.example",
      "X-AI200-CSRF": "1", "Content-Type": "application/json", "If-Match": etag }, headers),
    body: JSON.stringify(input) });
  const validate = (input, owner = "a", origin = "https://study.example", headers = {}) => request("/api/records/validate", {
    method: "POST", headers: merge({ Cookie: owner, "X-AI200-Account": owner, Origin: origin, "X-AI200-CSRF": "1",
      "Content-Type": "application/json" }, headers), body: JSON.stringify(input) });
  return { entries, logs, store, calls, request, read, put, validate };
}

test("a verified session check keeps the Easy Auth login cookie across app restarts", async (t) => {
  const server = createApp({ publicDir, store: {}, validate: () => true, origin: "https://study.example",
    authenticate: (request) => request.headers["x-signed-in"] ? { account: "a", displayName: "Synthetic account" } : null });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }));
  const session = async (headers) => (await fetch(`http://127.0.0.1:${server.address().port}/api/session`, { headers }))
    .headers.getSetCookie();
  const Cookie = "ARRAffinity=x; AppServiceAuthSession=abc+/=; AppServiceAuthSession1=def; other=1";
  const attributes = "Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax";
  assert.deepEqual(await session({ Cookie, "X-Signed-In": "1" }),
    [`AppServiceAuthSession=abc+/=; ${attributes}`, `AppServiceAuthSession1=def; ${attributes}`]);
  assert.deepEqual(await session({ Cookie }), [], "An unverified cookie was persisted.");
});

async function staticFixture(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "ai200-static-api-"));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const publicDir = path.join(base, "public");
  fs.mkdirSync(path.join(publicDir, "assets"), { recursive: true });
  const files = {
    "index.html": Buffer.from(`<!doctype html><title>Synthetic</title>${"<p>Synthetic lesson text.</p>".repeat(200)}`),
    "assets/app.js": Buffer.from(`${"const synthetic = 'value';\n".repeat(200)}`),
    "assets/site.css": Buffer.from(`${"body { color: #123456; }\n".repeat(200)}`),
    "assets/picture.png": Buffer.from(Array.from({ length: 512 }, (_, index) => (index * 31) % 256)),
    "assets/page.html": Buffer.from(`<!doctype html><title>Asset page</title>${"<p>Synthetic.</p>".repeat(100)}`),
    "assets/tool.exe": Buffer.from("not an allowed public type"),
    "data.json": Buffer.from(JSON.stringify({ synthetic: "x".repeat(2000) })),
    "app.js": Buffer.from("// outside the assets folder\n".repeat(100)),
  };
  for (const [name, contents] of Object.entries(files)) fs.writeFileSync(path.join(publicDir, name), contents);
  fs.writeFileSync(path.join(base, "secret.txt"), "outside the public directory");
  fs.mkdirSync(path.join(base, "public-evil"));
  fs.writeFileSync(path.join(base, "public-evil", "x.js"), "// sibling with the same prefix");
  const server = createApp({ publicDir, store: {}, validate: () => true, origin: "https://study.example",
    log: () => {}, authenticate: (request) => request.headers.cookie === "a"
      ? { account: "a", displayName: "Synthetic account" } : null });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }));
  const get = (route, { method = "GET", headers = {} } = {}) => new Promise((resolve, reject) => {
    const outgoing = http.request({ host: "127.0.0.1", port: server.address().port, path: route, method, headers,
      agent: false }, (incoming) => {
      const chunks = [];
      incoming.on("data", (chunk) => chunks.push(chunk));
      incoming.on("end", () => resolve({ status: incoming.statusCode, headers: incoming.headers, body: Buffer.concat(chunks) }));
      incoming.on("error", reject);
    });
    outgoing.on("error", reject);
    outgoing.end();
  });
  return { base, publicDir, files, get };
}

test("private API denies anonymous, forged platform headers, cross-origin writes, and body ownership", async (t) => {
  const { request, put, entries } = await fixture(t);
  assert.equal((await request("/api/records", { headers: { "X-MS-CLIENT-PRINCIPAL": "forged" } })).status, 401);
  assert.equal((await put(envelope(), "a", "new", { Origin: "https://other.example" })).status, 403);
  assert.equal((await put(envelope(), "a", "new", { "X-AI200-CSRF": "" })).status, 403);
  assert.equal((await put({ ...envelope(), owner: "b" })).status, 400);
  assert.equal(entries.size, 0);
  const session = await request("/api/session");
  assert.equal(session.headers.get("cache-control"), "no-store");
  assert.deepEqual(await session.json(), { enabled: true, account: null, displayName: null, email: null });
  const signedIn = await request("/api/session", { headers: { Cookie: "a" } });
  assert.equal(signedIn.headers.get("cache-control"), "no-store");
  assert.equal((await signedIn.json()).email, "a@example.test");
});

test("accounts are partitioned and stale or missing versions cannot overwrite data", async (t) => {
  const { read, put } = await fixture(t);
  const first = await put(envelope());
  assert.equal(first.status, 200);
  const saved = await first.json();
  assert.equal((await put(envelope(), "a")).status, 409);
  assert.equal((await put(envelope(), "a", saved.etag, { "If-Match": "" })).status, 409);
  assert.equal((await put(envelope(), "a", saved.etag)).status, 200);
  assert.equal((await put(envelope(), "a", saved.etag)).status, 409);
  assert.deepEqual((await (await read("b")).json()).records, []);
  const other = await put(envelope(), "b");
  assert.equal(other.status, 200);
  const own = await (await read("a")).json();
  assert.equal(own.records.length, 1);
  assert.equal(Object.hasOwn(own.records[0], "owner"), false);
});

test("retries are idempotent and tombstones block stale recreation", async (t) => {
  const { put } = await fixture(t);
  const input = envelope();
  const first = await (await put(input)).json();
  const retry = await (await put(input)).json();
  assert.equal(retry.etag, first.etag);
  assert.equal((await put({ ...input, raw: null })).status, 400);
  const cleared = await (await put(envelope(readingKey, null), "a", first.etag)).json();
  assert.equal(cleared.raw, null);
  assert.equal((await put(envelope(), "a", first.etag)).status, 409);
  assert.equal((await put(envelope())).status, 409);
});

test("only valid published study records are accepted; failed storage logs contain no private payload", async (t) => {
  const { put, store, logs } = await fixture(t);
  assert.equal((await put(envelope("ai200.practice.v1:04-practice-exam-a", "{}"))).status, 400);
  assert.equal((await put(envelope("ai200.annotations.v1:not-a-lesson", "{}"))).status, 400);
  assert.equal((await put(envelope(readingKey, '{"schema":99}'))).status, 400);
  assert.equal((await put({ ...envelope(), operationId: [randomUUID()] })).status, 400);
  store.write = async () => { throw new Error("DO_NOT_LOG_PRIVATE_HIGHLIGHT_OR_TOKEN"); };
  const response = await put(envelope());
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(JSON.stringify(logs).includes("DO_NOT_LOG"), false);
  assert.equal((await response.text()).includes("DO_NOT_LOG"), false);
});

test("an atomic-write race returns a conflict rather than success", async (t) => {
  const { put, store } = await fixture(t);
  store.write = async () => { throw Object.assign(new Error("ETag changed"), { code: 412 }); };
  assert.equal((await put(envelope())).status, 409);
});

test("import validation checks authentication, origin and schema without writing", async (t) => {
  const { entries, validate } = await fixture(t);
  assert.equal((await validate(envelope())).status, 200);
  assert.equal((await validate(envelope(readingKey, '{"schema":99}'))).status, 400);
  assert.equal((await validate(envelope(), "")).status, 401);
  assert.equal((await validate(envelope(), "a", "https://other.example")).status, 403);
  assert.equal(entries.size, 0);
});

test("record routes reject a missing or changed account assertion before reading, writing or validating", async (t) => {
  const { entries, calls, request, read, put, validate } = await fixture(t);
  const routes = { GET: (headers) => read("a", "", headers), PUT: (headers) => put(envelope(), "a", "new", headers),
    VALIDATE: (headers) => validate(envelope(), "a", undefined, headers) };
  for (const [name, send] of Object.entries(routes)) {
    const missing = await send({ "X-AI200-Account": null });
    assert.equal(missing.status, 428, name);
    assert.deepEqual(await missing.json(), { error: "ACCOUNT_REQUIRED" });
    assert.equal(missing.headers.get("cache-control"), "no-store");
    assert.equal((await send({ "X-AI200-Account": "" })).status, 428, name);
    for (const account of ["b", "ab", "x".repeat(300)]) {
      const changed = await send({ "X-AI200-Account": account });
      assert.equal(changed.status, 409, name);
      assert.deepEqual(await changed.json(), { error: "ACCOUNT_CHANGED" });
      assert.equal(changed.headers.get("cache-control"), "no-store");
    }
  }
  assert.equal((await read("b", "", { "X-AI200-Account": "a" })).status, 409);
  assert.equal(entries.size, 0);
  assert.deepEqual([calls.read, calls.write, calls.list.length], [0, 0, 0]);
  assert.equal((await request("/api/records", { headers: { "X-AI200-Account": "a" } })).status, 401);
  assert.equal((await request("/api/session", { headers: { Cookie: "a" } })).status, 200);
  assert.equal((await read()).status, 200);
  assert.equal((await put(envelope())).status, 200);
  assert.equal((await validate(envelope())).status, 200);
});

test("account assertion failures are not rate limited, while the per-account limit still applies", async (t) => {
  const { read } = await fixture(t);
  for (let index = 0; index < 250; index += 1) {
    assert.equal((await read("a", "", { "X-AI200-Account": "b" })).status, 409);
  }
  const statuses = [];
  let retryAfter = null;
  for (let batch = 0; batch < 7; batch += 1) {
    const responses = await Promise.all(Array.from({ length: batch === 6 ? 1 : 40 }, () => read()));
    for (const response of responses) {
      statuses.push(response.status);
      if (response.status === 429) retryAfter = response.headers.get("retry-after");
      await response.arrayBuffer();
    }
  }
  assert.equal(statuses.filter((status) => status === 200).length, 240);
  assert.equal(statuses.filter((status) => status === 429).length, 1);
  assert.equal(retryAfter, "60");
  assert.equal((await read("b")).status, 200);
});

test("record listings include a delta cursor and validate the since parameter", async (t) => {
  const { calls, read, put } = await fixture(t);
  const first = await (await put(envelope())).json();
  const second = await (await put(envelope("ai200.learning.v1", null))).json();
  assert.ok(first.etag && second.etag);
  const before = Math.floor(Date.now() / 1000);
  const response = await read();
  const after = Math.floor(Date.now() / 1000);
  const page = await response.json();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(Object.keys(page).sort(), ["continuation", "cursor", "records"]);
  assert.equal(page.continuation, null);
  assert.equal(page.records.length, 2);
  assert.ok(Number.isInteger(page.cursor) && page.cursor >= before - 10 && page.cursor <= after - 10);
  assert.deepEqual(Object.keys(page.records[0]).sort(), ["etag", "key", "operationId", "raw", "updatedAt"]);
  assert.equal(calls.list.at(-1).since, undefined);

  const delta = await (await read("a", "?since=1002")).json();
  assert.deepEqual(delta.records.map((record) => record.key), ["ai200.learning.v1"]);
  assert.equal(delta.cursor >= before - 10, true);
  assert.deepEqual(calls.list.at(-1), { owner: "a", continuation: undefined, since: 1002 });
  assert.equal((await (await read("a", "?since=1003")).json()).records.length, 0);
  assert.equal((await (await read("a", "?since=0")).json()).records.length, 2);
  assert.equal(calls.list.at(-1).since, 0);
  assert.equal((await read("a", "?since=000000000001")).status, 200);
  assert.equal((await read("a", `?since=${Math.floor(Date.now() / 1000) + 30}`)).status, 200);

  const listed = calls.list.length;
  const invalid = ["abc", "-1", "-0", "1.5", "1e3", "0x10", "", "%205", "1000000000000", "9".repeat(40),
    "999999999999", String(Math.floor(Date.now() / 1000) + 3600)];
  for (const since of invalid) {
    const rejected = await read("a", `?since=${since}`);
    assert.equal(rejected.status, 400, since);
    assert.deepEqual(await rejected.json(), { error: "INVALID_CURSOR" });
    assert.equal(rejected.headers.get("cache-control"), "no-store");
  }
  assert.equal(calls.list.length, listed);
});

test("continuation tokens and since are forwarded together and long tokens are refused", async (t) => {
  const { store, read } = await fixture(t);
  const lists = [];
  store.list = async (owner, continuation, since) => {
    lists.push({ owner, continuation, since });
    return { records: [], continuation: continuation ? null : "opaque-next-page" };
  };
  const first = await (await read("a", "?since=1234")).json();
  assert.equal(first.continuation, "opaque-next-page");
  const second = await (await read("a", `?since=1234&continuation=${encodeURIComponent(first.continuation)}`)).json();
  assert.equal(second.continuation, null);
  assert.deepEqual(lists, [{ owner: "a", continuation: undefined, since: 1234 },
    { owner: "a", continuation: "opaque-next-page", since: 1234 }]);
  const tooLong = await read("a", `?continuation=${"x".repeat(16001)}`);
  assert.equal(tooLong.status, 400);
  assert.deepEqual(await tooLong.json(), { error: "INVALID_CONTINUATION" });
  assert.equal(lists.length, 2);
});

test("the Cosmos store lists one 50-item page per request and filters by _ts only when asked", async () => {
  const queries = [];
  const container = { items: { query: (spec, options) => {
    queries.push({ spec, options });
    return { fetchNext: async () => ({ resources: [{ key: "k" }], continuationToken: options.continuationToken ? undefined : "next" }) };
  } } };
  const store = containerStore(container);
  const all = await store.list("owner-hash");
  assert.deepEqual(all, { records: [{ key: "k" }], continuation: "next" });
  assert.deepEqual(queries[0].spec, { query: "SELECT * FROM c WHERE c.owner = @owner",
    parameters: [{ name: "@owner", value: "owner-hash" }] });
  assert.deepEqual(queries[0].options, { partitionKey: "owner-hash", maxItemCount: 50, continuationToken: undefined });
  const delta = await store.list("owner-hash", "opaque-token", 1700000000);
  assert.deepEqual(delta, { records: [{ key: "k" }], continuation: null });
  assert.deepEqual(queries[1].spec, { query: "SELECT * FROM c WHERE c.owner = @owner AND c._ts >= @since",
    parameters: [{ name: "@owner", value: "owner-hash" }, { name: "@since", value: 1700000000 }] });
  assert.deepEqual(queries[1].options, { partitionKey: "owner-hash", maxItemCount: 50, continuationToken: "opaque-token" });
  await store.list("owner-hash", undefined, 0);
  assert.deepEqual(queries[2].spec.parameters[1], { name: "@since", value: 0 });
});

test("public files are readable without authentication but private paths stay outside the public root", async (t) => {
  const { request } = await fixture(t);
  assert.equal((await request("/assets/study-library.js")).status, 200);
  const head = await request("/assets/study-library.js", { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  for (const route of ["/%2e%2e%2fREADME.md", "/server/app.cjs", "/.git/config"]) {
    assert.equal((await request(route)).status, 404);
  }
});

test("Easy Auth identity is accepted only inside the explicitly configured App Service boundary", () => {
  const principal = { auth_typ: "aad", claims: [
    { typ: "tid", val: "11111111-1111-1111-1111-111111111111" },
    { typ: "oid", val: "22222222-2222-2222-2222-222222222222" },
    { typ: "name", val: "Synthetic account" },
  ] };
  const request = { headers: { "x-ms-client-principal": Buffer.from(JSON.stringify(principal)).toString("base64") } };
  assert.equal(easyAuth(request, {}), null);
  const env = { AUTH_MODE: "appservice", WEBSITE_SITE_NAME: "synthetic", ENTRA_CLIENT_ID: "public-client-id" };
  const identity = easyAuth(request, env);
  assert.match(identity.account, /^[a-f0-9]{64}$/);
  assert.equal(identity.displayName, "Synthetic account");
  assert.equal(identity.email, null);
  const readEmail = (...claims) => easyAuth({ headers: { "x-ms-client-principal": Buffer.from(
    JSON.stringify({ ...principal, claims: [...principal.claims, ...claims] }),
  ).toString("base64") } }, env).email;
  const username = { typ: "preferred_username", val: "login@example.test" };
  assert.equal(readEmail(username, { typ: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
    val: "mail@example.test" }), "mail@example.test");
  assert.equal(readEmail(username), "login@example.test");
  assert.equal(readEmail({ ...username, val: "synthetic-user" }), null);
  principal.claims[0].val = "33333333-3333-3333-3333-333333333333";
  request.headers["x-ms-client-principal"] = Buffer.from(JSON.stringify(principal)).toString("base64");
  assert.notEqual(easyAuth(request, env).account, identity.account);
  request.headers["x-ms-client-principal"] = "invalid";
  assert.equal(easyAuth(request, env), null);
});

const decoders = { br: zlib.brotliDecompressSync, gzip: zlib.gunzipSync };
const staticPaths = { "/": "index.html", "/assets/app.js": "assets/app.js", "/assets/site.css": "assets/site.css",
  "/data.json": "data.json" };

test("text files negotiate brotli or gzip with distinct strong validators and keep identity available", async (t) => {
  const { publicDir, files, get } = await staticFixture(t);
  for (const [route, name] of Object.entries(staticPaths)) {
    const original = files[name];
    const identity = await get(route);
    assert.equal(identity.status, 200, route);
    assert.equal(identity.headers["content-encoding"], undefined);
    assert.deepEqual(identity.body, original);
    assert.equal(identity.headers["content-length"], String(original.length));
    assert.equal(identity.headers.vary, "Accept-Encoding");
    assert.equal(identity.headers.etag, `"${sha256(original).slice(0, 32)}"`);
    assert.equal(identity.headers["last-modified"], fs.statSync(path.join(publicDir, name)).mtime.toUTCString());
    assert.equal(identity.headers["cache-control"], "no-cache");
    const etags = { identity: identity.headers.etag };
    for (const [accept, encoding] of [["br", "br"], ["gzip", "gzip"], ["gzip, deflate, br", "br"],
      ["br;q=0, gzip", "gzip"], ["*", "br"], ["BR", "br"], ["gzip;q=0.5, br;q=0", "gzip"]]) {
      const encoded = await get(route, { headers: { "Accept-Encoding": accept } });
      assert.equal(encoded.status, 200, `${route} ${accept}`);
      assert.equal(encoded.headers["content-encoding"], encoding, `${route} ${accept}`);
      assert.deepEqual(decoders[encoding](encoded.body), original);
      assert.ok(encoded.body.length < original.length);
      assert.equal(encoded.headers["content-length"], String(encoded.body.length));
      assert.equal(encoded.headers.vary, "Accept-Encoding");
      assert.equal(encoded.headers["content-type"], identity.headers["content-type"]);
      assert.equal(encoded.headers["last-modified"], identity.headers["last-modified"]);
      assert.match(encoded.headers.etag, encoding === "br" ? /^"[a-f0-9]{32}-br"$/ : /^"[a-f0-9]{32}-gz"$/);
      assert.equal(etags[encoding] === undefined || etags[encoding] === encoded.headers.etag, true);
      etags[encoding] = encoded.headers.etag;
    }
    assert.equal(new Set(Object.values(etags)).size, 3);
    for (const accept of ["identity", "deflate", "br;q=0, gzip;q=0", "br;q=0, gzip;q=0, *;q=1"]) {
      const plain = await get(route, { headers: { "Accept-Encoding": accept } });
      assert.equal(plain.headers["content-encoding"], undefined, accept);
      assert.deepEqual(plain.body, original);
    }
  }
});

test("conditional requests return 304 for exact, listed, weak and wildcard If-None-Match values", async (t) => {
  const { get } = await staticFixture(t);
  const route = "/assets/app.js";
  const first = await get(route, { headers: { "Accept-Encoding": "gzip" } });
  const { etag } = first.headers;
  const matches = [etag, `"stale", ${etag}`, `W/${etag}`, `W/"other" , W/${etag}`, `${etag},"stale"`, "*"];
  for (const match of matches) {
    for (const method of ["GET", "HEAD"]) {
      const cached = await get(route, { method, headers: { "Accept-Encoding": "gzip", "If-None-Match": match } });
      assert.equal(cached.status, 304, `${method} ${match}`);
      assert.equal(cached.body.length, 0);
      for (const name of ["etag", "cache-control", "vary", "last-modified"]) {
        assert.equal(cached.headers[name], first.headers[name], name);
      }
    }
  }
  for (const match of ['"stale"', `${etag.slice(0, -1)}x"`, `"${etag.slice(1, -1)}"x`]) {
    const changed = await get(route, { headers: { "Accept-Encoding": "gzip", "If-None-Match": match } });
    assert.equal(changed.status, 200, match);
    assert.equal(changed.headers["content-encoding"], "gzip");
  }
  const identity = await get(route);
  const crossed = await get(route, { headers: { "Accept-Encoding": "gzip", "If-None-Match": identity.headers.etag } });
  assert.equal(crossed.status, 200);
  assert.equal((await get(route, { headers: { "If-None-Match": identity.headers.etag } })).status, 304);
});

test("only content-hashed asset URLs are immutable and HTML is always revalidated", async (t) => {
  const { files, get } = await staticFixture(t);
  const short = (name) => sha256(files[name]).slice(0, 12);
  const immutable = "public, max-age=31536000, immutable";
  const hashed = `/assets/app.js?v=${short("assets/app.js")}`;
  const control = async (route, headers = {}) => (await get(route, { headers })).headers["cache-control"];
  assert.equal(await control(hashed), immutable);
  assert.equal(await control(hashed, { "Accept-Encoding": "br" }), immutable);
  assert.equal(await control(`/assets/picture.png?v=${short("assets/picture.png")}`), immutable);
  const revalidated = await get(hashed, { headers: { "Accept-Encoding": "br" } });
  const cached = await get(hashed, { headers: { "Accept-Encoding": "br", "If-None-Match": revalidated.headers.etag } });
  assert.equal(cached.status, 304);
  assert.equal(cached.headers["cache-control"], immutable);
  const notImmutable = [
    "/assets/app.js", `/assets/app.js?v=${"0".repeat(12)}`, `/assets/app.js?v=${short("assets/app.js")}0`,
    `/assets/app.js?v=${short("assets/app.js").slice(0, 11)}`, `/assets/app.js?v=${short("assets/site.css")}`,
    `/assets/app.js?v=`, `/assets/page.html?v=${short("assets/page.html")}`,
    `/index.html?v=${short("index.html")}`, `/?v=${short("index.html")}`,
    `/app.js?v=${short("app.js")}`, `/assets/..%2fapp.js?v=${short("app.js")}`,
  ];
  for (const route of notImmutable) {
    const response = await get(route);
    assert.equal(response.status, 200, route);
    assert.equal(response.headers["cache-control"], "no-cache", route);
  }
});

test("HEAD returns the same status and headers as GET without a body", async (t) => {
  const { get } = await staticFixture(t);
  for (const headers of [{}, { "Accept-Encoding": "gzip" }, { "Accept-Encoding": "br" }]) {
    for (const route of ["/assets/app.js", "/", "/assets/picture.png"]) {
      const full = await get(route, { headers });
      const head = await get(route, { method: "HEAD", headers });
      assert.equal(head.status, full.status);
      assert.equal(head.body.length, 0);
      assert.ok(full.body.length > 0);
      assert.deepEqual({ ...head.headers, date: "" }, { ...full.headers, date: "" });
    }
  }
});

test("images and other binary assets are never compressed", async (t) => {
  const { files, get } = await staticFixture(t);
  const response = await get("/assets/picture.png", { headers: { "Accept-Encoding": "br, gzip" } });
  assert.equal(response.status, 200);
  assert.equal(response.headers["content-encoding"], undefined);
  assert.equal(response.headers["content-type"], "image/png");
  assert.equal(response.headers["content-length"], String(files["assets/picture.png"].length));
  assert.equal(response.headers.vary, "Accept-Encoding");
  assert.equal(response.headers.etag, `"${sha256(files["assets/picture.png"]).slice(0, 32)}"`);
  assert.deepEqual(response.body, files["assets/picture.png"]);
});

test("static delivery never changes private API caching, compression or health responses", async (t) => {
  const { get } = await staticFixture(t);
  const headers = { "Accept-Encoding": "br, gzip", Cookie: "a" };
  const session = await get("/api/session", { headers });
  assert.equal(session.status, 200);
  assert.equal(session.headers["cache-control"], "no-store");
  assert.equal(session.headers.vary, "Cookie");
  assert.equal(session.headers["content-encoding"], undefined);
  assert.equal(session.headers.etag, undefined);
  assert.equal(JSON.parse(session.body).account, "a");
  const anonymous = await get("/api/records", { headers: { "Accept-Encoding": "gzip" } });
  assert.equal(anonymous.status, 401);
  assert.equal(anonymous.headers["cache-control"], "no-store");
  assert.equal(anonymous.headers["content-encoding"], undefined);
  const health = await get("/healthz", { headers });
  assert.equal(health.status, 200);
  assert.deepEqual(JSON.parse(health.body), { status: "ok" });
  assert.equal(health.headers["content-encoding"], undefined);
  assert.equal(health.headers["x-content-type-options"], "nosniff");
});

test("path traversal, unsupported types, directories and other methods are refused", async (t) => {
  const { base, publicDir, get } = await staticFixture(t);
  let linked = false;
  try {
    fs.symlinkSync(path.join(base, "secret.txt"), path.join(publicDir, "linked.txt"), "file");
    linked = true;
  } catch (error) {
    if (!["EPERM", "EACCES", "ENOSYS"].includes(error.code)) throw error;
  }
  const refused = ["/%2e%2e%2fsecret.txt", "/..%2fsecret.txt", "/assets/..%2f..%2fsecret.txt", "/..%2fpublic-evil%2fx.js",
    "/assets", "/assets/", "/missing.js", "/assets/missing.css", "/assets/tool.exe", "/assets/app.js/extra",
    ...(linked ? ["/linked.txt"] : [])];
  for (const route of refused) {
    const response = await get(route, { headers: { "Accept-Encoding": "gzip" } });
    assert.equal(response.status, 404, route);
    assert.deepEqual(JSON.parse(response.body), { error: "NOT_FOUND" });
    assert.equal(response.headers["content-encoding"], undefined);
    assert.equal(response.headers.etag, undefined);
  }
  const malformed = await get("/%E0%A4%A");
  assert.equal(malformed.status, 400);
  const post = await get("/assets/app.js", { method: "POST" });
  assert.equal(post.status, 405);
  assert.deepEqual(JSON.parse(post.body), { error: "METHOD_NOT_ALLOWED" });
});

test("changed files get new validators and bodies even when the size is unchanged", async (t) => {
  const { publicDir, get } = await staticFixture(t);
  const route = "/assets/app.js";
  const file = path.join(publicDir, "assets", "app.js");
  const encoded = { "Accept-Encoding": "gzip" };
  const before = await get(route);
  const beforeEncoded = await get(route, { headers: encoded });
  const replacement = Buffer.from("B".repeat(fs.statSync(file).size));
  fs.writeFileSync(file, replacement);
  const later = new Date(fs.statSync(file).mtime.getTime() + 5000);
  fs.utimesSync(file, later, later);
  const after = await get(route);
  const afterEncoded = await get(route, { headers: encoded });
  assert.deepEqual(after.body, replacement);
  assert.deepEqual(zlib.gunzipSync(afterEncoded.body), replacement);
  assert.notEqual(after.headers.etag, before.headers.etag);
  assert.notEqual(afterEncoded.headers.etag, beforeEncoded.headers.etag);
  assert.notEqual(after.headers["last-modified"], before.headers["last-modified"]);
  assert.equal((await get(route, { headers: { ...encoded, "If-None-Match": beforeEncoded.headers.etag } })).status, 200);
  assert.equal((await get(route, { headers: { ...encoded, "If-None-Match": afterEncoded.headers.etag } })).status, 304);
});

test("the static cache is bounded, evicts oldest first, coalesces work and drops stale files", async () => {
  const payload = (letter) => Buffer.from(letter.repeat(4000));
  const size = zlib.gzipSync(payload("a"), { level: 9 }).length;
  const cache = createStaticCache(size * 2 + 1);
  const loads = [];
  const encode = (name, signature = "1:1") => cache.encode(name, signature, "gzip", async () => {
    loads.push(name);
    return payload(name);
  });
  assert.deepEqual(zlib.gunzipSync(await encode("a")), payload("a"));
  await encode("b");
  await encode("a");
  assert.deepEqual(loads, ["a", "b"]);
  assert.equal(cache.bytes, size * 2);
  await encode("c");
  assert.equal(cache.bytes, size * 2);
  loads.length = 0;
  await encode("b");
  await encode("c");
  assert.deepEqual(loads, []);
  await encode("a");
  assert.deepEqual(loads, ["a"]);

  const roomy = createStaticCache();
  let work = 0;
  const slow = () => roomy.encode("file", "1:1", "br", async () => { work += 1; return payload("z"); });
  const [one, two] = await Promise.all([slow(), slow()]);
  assert.equal(work, 1);
  assert.equal(one, two);
  assert.deepEqual(zlib.brotliDecompressSync(one), payload("z"));
  roomy.remember("file", "1:1", "digest-one");
  assert.equal(roomy.digest("file", "1:1"), "digest-one");
  assert.equal(roomy.digest("file", "2:1"), undefined);
  assert.ok(roomy.bytes > 0);
  roomy.remember("file", "2:1", "digest-two");
  assert.equal(roomy.bytes, 0);
  assert.equal(roomy.digest("file", "2:1"), "digest-two");

  const tiny = createStaticCache(10);
  const huge = Buffer.from(Array.from({ length: 4096 }, (_, index) => (index * 2654435761) % 251));
  let reloads = 0;
  const load = async () => { reloads += 1; return huge; };
  assert.deepEqual(zlib.gunzipSync(await tiny.encode("big", "1:1", "gzip", load)), huge);
  await tiny.encode("big", "1:1", "gzip", load);
  assert.equal(tiny.bytes, 0);
  assert.equal(reloads, 2);
});
