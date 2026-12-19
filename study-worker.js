self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const scope = new URL(self.registration.scope);
  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)
    || !/^(?:[^/]+\.html)?$/.test(url.pathname.slice(scope.pathname.length))) return;
  event.respondWith(loadStudyPage(request));
});

async function loadStudyPage(request) {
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
  return new Response(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><title>AI-200 is unavailable</title>
<style>body{font:1rem/1.55 system-ui;margin:12vh auto;padding:0 1rem;max-width:28rem}a{display:inline-flex;align-items:center;min-height:44px}</style>
<main><p>AI-200 Study Guide</p><h1>Can’t open this page</h1>
<p>The study site didn’t respond. Check your connection and try again. Your saved progress hasn’t been cleared.</p>
<a href="">Try again</a></main></html>`, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
