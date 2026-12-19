const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const script = readFileSync(path.join(__dirname, "..", "study-worker.js"), "utf8");

function navigation(fetch, route, options = {}) {
  const listeners = new Map();
  vm.runInNewContext(script, {
    self: { registration: { scope: "https://study.example/guide/" }, addEventListener: (name, listener) => listeners.set(name, listener) },
    URL, Response, AbortController, setTimeout, clearTimeout, fetch,
  });
  const request = { url: new URL(route, "https://study.example").href, mode: "navigate", method: "GET", ...options };
  let result;
  listeners.get("fetch")({ request, respondWith: (response) => { result = response; } });
  return result;
}

test("failed study navigations show a retry page, but working pages pass through", async () => {
  const original = new Response("Guide");
  assert.equal(await navigation(async () => original, "/guide/"), original);
  const notFound = new Response("Not found", { status: 404 });
  assert.equal(await navigation(async () => notFound, "/guide/missing.html"), notFound);
  for (const fetch of [async () => { throw new TypeError("offline"); }, async () => new Response("down", { status: 500 })]) {
    const retry = await navigation(fetch, "/guide/lesson.html");
    assert.equal(retry.status, 503);
    assert.equal(retry.headers.get("cache-control"), "no-store");
    assert.match(await retry.text(), /<a href="">Try again<\/a>/);
  }
});

test("the worker does not claim auth, sync, asset, or out-of-scope requests", () => {
  for (const [route, options] of [
    ["/guide/.auth/login/aad"], ["/guide/api/session"], ["/guide/api/records", { method: "POST" }],
    ["/guide/assets/study-startup.js"], ["/guide/lesson.html", { mode: "cors" }], ["/another/lesson.html"],
  ]) {
    assert.equal(navigation(() => assert.fail(`Unexpected fetch for ${route}`), route, options), undefined);
  }
});
