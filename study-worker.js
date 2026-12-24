const scope = new URL(self.registration.scope);
const pack = self.studyOfflinePack;
const cachePrefix = `ai200-offline-v1:${scope.pathname}:`;
const currentPack = pack && cachePrefix + pack.revision;
const completeKey = new URL("./.ai200-offline-complete", scope).href;
let packChange;

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const relative = url.pathname.slice(scope.pathname.length);
  if (request.mode === "navigate" && /^(?:[^/]+\.html)?$/.test(relative)) {
    event.respondWith(loadStudyPage(request, relative === "index.html" ? scope.href : url.origin + url.pathname));
  } else if (pack && relative.startsWith("assets/")) {
    event.respondWith(savedResponse(url.href).catch(() => undefined).then((saved) => saved || fetch(request)));
  }
});

self.addEventListener("message", (event) => {
  const [reply] = event.ports;
  const action = event.data?.offlineStudy;
  if (!pack || !reply || !["status", "download", "remove"].includes(action)) return;
  if (action !== "status") {
    if (packChange) {
      reply.postMessage({ error: true });
      return;
    }
    const progress = event.data.reportProgress === true
      ? (completed, total) => reply.postMessage({ progress: { completed, total } })
      : () => {};
    packChange = (action === "download" ? downloadPack(progress) : removePacks()).finally(() => { packChange = undefined; });
  }
  event.waitUntil((action !== "status" ? packChange : Promise.resolve()).then(async () => {
    const saved = await downloadedPack();
    reply.postMessage({ state: saved === currentPack ? "ready" : saved ? "update" : "empty", bytes: pack.bytes });
  }).catch((error) => {
    console.warn("Offline study download operation failed.", error);
    reply.postMessage({ error: true });
  }));
});

async function packNames() {
  return (await caches.keys()).filter((name) => name.startsWith(cachePrefix));
}

async function downloadedPack() {
  if (!pack) return;
  const names = (await packNames()).reverse();
  for (const name of names) {
    if (await caches.match(completeKey, { cacheName: name })) return name;
  }
}

async function savedResponse(url) {
  const cacheName = await downloadedPack();
  if (cacheName) return caches.match(url, { cacheName });
}

async function removePacks(keep) {
  const names = await packNames();
  await Promise.all(names.filter((name) => name !== keep).map((name) => caches.delete(name)));
}

async function downloadPack(progress) {
  if (await downloadedPack() === currentPack) return;
  await caches.delete(currentPack);
  const cache = await caches.open(currentPack);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);
  try {
    // Keep each batch small and publish the pack only once all files are verified.
    for (let offset = 0; offset < pack.files.length; offset += 8) {
      const batch = pack.files.slice(offset, offset + 8);
      await cache.addAll(batch.map(([url, integrity]) =>
        new Request(new URL(url, scope), {
          mode: "same-origin", credentials: "omit", cache: "no-store", redirect: "error", integrity, signal: controller.signal,
        })));
      progress(offset + batch.length, pack.files.length);
    }
    await cache.put(completeKey, new Response("complete"));
  } catch (error) {
    await caches.delete(currentPack);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
  await removePacks(currentPack);
}

async function loadStudyPage(request, cacheKey) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response.status < 500) return response;
  } catch {
    // The network failed or timed out. Never substitute a cached authenticated page.
  } finally {
    clearTimeout(timeout);
  }
  const saved = await savedResponse(cacheKey).catch(() => undefined);
  return saved || new Response(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><title>AI-200 is unavailable</title>
<style>body{font:1rem/1.55 system-ui;margin:12vh auto;padding:0 1rem;max-width:28rem}a{display:inline-flex;align-items:center;min-height:44px}</style>
<main><p>AI-200 Study Guide</p><h1>Can’t open this page</h1>
<p>This page is not available offline. Reconnect and try again. Your saved progress hasn’t been cleared.</p>
<a href="">Try again</a></main></html>`, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
