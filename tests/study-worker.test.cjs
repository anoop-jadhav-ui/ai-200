const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const script = readFileSync(path.join(__dirname, "..", "study-worker.js"), "utf8");

function worker(fetch, { pack, caches } = {}) {
  const listeners = new Map();
  const lifecycle = [];
  vm.runInNewContext(script, {
    self: { studyOfflinePack: pack, registration: { scope: "https://study.example/guide/" },
      skipWaiting: async () => lifecycle.push("skip waiting"),
      clients: { claim: async () => lifecycle.push("claim clients") },
      addEventListener: (name, listener) => listeners.set(name, listener) },
    URL, Request, Response, AbortController, setTimeout, clearTimeout, fetch, caches,
  });
  return {
    lifecycle,
    dispatch(name) {
      let work;
      listeners.get(name)({ waitUntil: (promise) => { work = promise; } });
      return work;
    },
    request(route, options = {}) {
      const request = { url: new URL(route, "https://study.example").href, mode: "navigate", method: "GET", ...options };
      let result;
      listeners.get("fetch")({ request, respondWith: (response) => { result = response; } });
      return result;
    },
    message(action, onProgress) {
      return new Promise((resolve) => listeners.get("message")({
        data: { offlineStudy: action, reportProgress: Boolean(onProgress) },
        ports: [{ postMessage: (message) => message.progress && onProgress ? onProgress(message.progress) : resolve(message) }],
        waitUntil() {},
      }));
    },
  };
}

test("a replacement worker activates and claims open clients without waiting for them to close", async () => {
  const app = worker();
  await app.dispatch("install");
  await app.dispatch("activate");
  assert.deepEqual(app.lifecycle, ["skip waiting", "claim clients"]);
});

test("failed study navigations show a retry page, but working pages pass through", async () => {
  const original = new Response("Guide");
  assert.equal(await worker(async () => original).request("/guide/"), original);
  const notFound = new Response("Not found", { status: 404 });
  assert.equal(await worker(async () => notFound).request("/guide/missing.html"), notFound);
  for (const fetch of [async () => { throw new TypeError("offline"); }, async () => new Response("down", { status: 500 })]) {
    const retry = await worker(fetch).request("/guide/lesson.html");
    assert.equal(retry.status, 503);
    assert.equal(retry.headers.get("cache-control"), "no-store");
    assert.match(await retry.text(), /<a href="">Try again<\/a>/);
  }
});

test("the worker does not claim auth, sync, or out-of-scope requests", () => {
  const app = worker(() => assert.fail("Unexpected fetch"), { pack: { revision: "new" } });
  for (const [route, options] of [
    ["/guide/.auth/login/aad"], ["/guide/api/session"], ["/guide/api/records", { method: "POST" }],
    ["/guide/lesson.html", { mode: "cors" }], ["/another/lesson.html"], ["https://elsewhere.test/guide/assets/style.css"],
  ]) {
    assert.equal(app.request(route, options), undefined);
  }
});

test("a completed pack serves offline deep links and their exact assets; removing it leaves unrelated caches alone", async () => {
  const storage = new Map([["not-a-study-cache", new Map()]]);
  let failBatch = Infinity;
  let release = "";
  const caches = {
    keys: async () => [...storage.keys()],
    delete: async (name) => storage.delete(name),
    match: async (url, { cacheName }) => storage.get(cacheName)?.get(url)?.clone(),
    async open(name) {
      const records = new Map();
      let batch = 0;
      storage.set(name, records);
      return {
        async addAll(requests) {
          if (++batch === failBatch) throw new Error("network failed");
          for (const request of requests) {
            assert.equal(request.credentials, "omit");
            assert.equal(request.redirect, "error");
            assert.equal(request.integrity, "sha256-test");
            records.set(request.url, new Response(request.url + release));
          }
        },
        async put(url, response) { records.set(url, response); },
      };
    },
  };
  const offline = async () => { throw new Error("offline"); };
  const files = ["./", "lesson.html", "assets/style.css?v=published",
    ...Array.from({ length: 8 }, (_, index) => `lesson-${index}.html`)].map((url) => [url, "sha256-test"]);
  const app = worker(offline, { pack: { revision: "first", files, bytes: 123 }, caches });
  assert.equal((await app.message("status")).state, "empty");
  const progress = [];
  assert.equal((await app.message("download", ({ completed, total }) => progress.push([completed, total]))).state, "ready");
  assert.deepEqual(progress, [[8, 11], [11, 11]]);
  assert.equal(await (await app.request("/guide/lesson.html?resume=1")).text(), "https://study.example/guide/lesson.html");
  assert.equal(await (await app.request("/guide/index.html")).text(), "https://study.example/guide/");
  assert.equal((await app.request("/guide/assets/style.css?v=published", { mode: "cors" })).status, 200);
  await assert.rejects(app.request("/guide/assets/style.css?v=different", { mode: "cors" }), /offline/);

  const updated = worker(offline, { pack: { revision: "next", files, bytes: 123 }, caches });
  assert.equal((await updated.message("status")).state, "update");
  release = " updated";
  failBatch = 2;
  progress.length = 0;
  assert.equal((await updated.message("download", ({ completed }) => progress.push(completed))).error, true);
  assert.deepEqual(progress, [8]);
  assert.equal(await (await updated.request("/guide/")).text(), "https://study.example/guide/");
  assert.equal((await updated.message("status")).state, "update");
  failBatch = Infinity;
  assert.equal((await updated.message("download")).state, "ready");
  assert.equal(await (await updated.request("/guide/")).text(), "https://study.example/guide/ updated");
  assert.deepEqual([...storage.keys()], ["not-a-study-cache", "ai200-offline-v1:/guide/:next"]);
  assert.equal((await updated.message("remove")).state, "empty");
  assert.equal((await updated.request("/guide/")).status, 503);
  assert.deepEqual([...storage.keys()], ["not-a-study-cache"]);
});
