window.runAI200SyncChecks = async function (options) {
  "use strict";
  const { invitationOnly = false } = options || {};
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const wait = async (condition, timeout = 9000) => {
    const end = performance.now() + timeout;
    while (performance.now() < end) {
      if (condition()) return;
      await pause(40);
    }
    throw new Error("Sync fixture timed out.");
  };
  const prefix = `ai200-test-${crypto.randomUUID()}`;
  const frames = [];
  const databases = new Set();
  const connections = new Set();
  const records = new Map();
  const requests = [];
  const names = new Map();
  const sessionAccounts = new Map();
  const down = new Set();
  const expired = new Set();
  const changeOnce = new Set();
  let clock = 0;
  let version = 0;
  let blockWrites = false;
  let loseNext = false;
  let holdPut;
  let writes = 0;
  const legacy = JSON.stringify({ schema: 1, completed: ["synthetic-legacy-only"], lastLesson: null, highlights: true });
  const response = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  const expose = (record) => ({ key: record.key, raw: record.raw, etag: record.etag, operationId: record.operationId, updatedAt: record.updatedAt });
  const fixtureName = `__syncFixture${prefix.replaceAll("-", "")}`;
  window[fixtureName] = {
    open(name) {
      databases.add(name);
      const request = indexedDB.open(name, 1);
      request.addEventListener("success", () => connections.add(request.result));
      return request;
    },
    async fetch(account, url, options = {}) {
      const method = options.method || "GET";
      const path = url.split("?")[0];
      const headers = options.headers || {};
      requests.push({ account, method, path, headers, keepalive: options.keepalive });
      if (path === "/api/session") {
        if (account === "synthetic-local") return response({}, 404);
        if (down.has(account)) return response({ error: "DOWN" }, 503);
        const sessionAccount = sessionAccounts.has(account) ? sessionAccounts.get(account) : account;
        return response({ enabled: true, account: sessionAccount,
          displayName: sessionAccount ? (names.get(sessionAccount) ?? `Synthetic ${sessionAccount}`) : null,
          email: sessionAccount === "synthetic-a" || sessionAccount === "synthetic-expired" ? `${sessionAccount}@example.test` : null });
      }
      if (!account || expired.has(account)) return response({ error: "SIGN_IN_REQUIRED" }, 401);
      if (!headers["X-AI200-Account"]) return response({ error: "ACCOUNT_REQUIRED" }, 428);
      if (headers["X-AI200-Account"] !== account || changeOnce.delete(account)) return response({ error: "ACCOUNT_CHANGED" }, 409);
      const items = records.get(account) || new Map();
      records.set(account, items);
      if (method !== "PUT") {
        const since = new URL(url, "http://fixture.invalid").searchParams.get("since");
        const listed = [...items.values()].filter((record) => since === null || record.savedAt >= Number(since));
        return response({ records: listed.map(expose), continuation: null, cursor: Math.max(0, clock - 5) });
      }
      if (blockWrites) throw new TypeError("Synthetic offline write.");
      const input = JSON.parse(options.body);
      const previous = items.get(input.key);
      if (previous?.operationId === input.operationId) return response(expose(previous));
      if ((previous?.etag || "new") !== headers["If-Match"]) return response({ error: "CONFLICT", record: previous ? expose(previous) : null }, 409);
      const saved = { ...input, etag: `"test-${++version}"`, savedAt: ++clock, updatedAt: Date.now() };
      items.set(input.key, saved);
      writes += 1;
      if (holdPut) {
        const gate = holdPut;
        holdPut = undefined;
        await gate;
      }
      if (loseNext) {
        loseNext = false;
        throw new TypeError("Synthetic lost response.");
      }
      return response(expose(saved));
    },
  };
  const header = `<header class="site-header"><div class="header-inner"><button class="profile-button" type="button" aria-label="Account" aria-haspopup="dialog" data-sync-account hidden><span class="profile-avatar" data-sync-avatar aria-hidden="true"></span></button></div></header>`;
  async function mount(account, device, { denied = false, html = null, session = null, offlineAccount = null,
    authRecoveryOptOut = null, fresh = false } = {}) {
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;left:-10000px;top:0;width:320px;height:850px";
    frames.push(frame);
    let loads = 0;
    frame.addEventListener("load", () => { loads += 1; });
    const seeded = session ? `[["ai200.sync.session.v1", ${JSON.stringify(session)}]]` : "[]";
    const setup = `<base href="${document.baseURI}">
      <link rel="stylesheet" href="assets/study-pack.css"><script>
      Object.defineProperty(document, "hidden", { configurable: true, value: false });
      window.__legacy = new Map(${JSON.stringify(fresh ? [] : [["ai200.learning.v1", legacy]])});
      if (${JSON.stringify(offlineAccount)} !== null) window.__legacy.set("ai200.sync.offline-account.v1", ${JSON.stringify(offlineAccount)});
      if (${JSON.stringify(authRecoveryOptOut)} !== null) window.__legacy.set("ai200.sync.auth-recovery-optout.v1", ${JSON.stringify(authRecoveryOptOut)});
      window.__session = new Map(${seeded});
      window.__authRedirects = [];
      const nativeAnchorClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function() {
        if (this.href.includes("/.auth/login/aad?")) { window.__authRedirects.push(this.href); return; }
        nativeAnchorClick.call(this);
      };
      Object.defineProperty(window, "localStorage", { value: {
        get length(){return window.__legacy.size}, key(i){return [...window.__legacy.keys()][i]},
        getItem(k){return window.__legacy.get(k)??null}, setItem(k,v){window.__legacy.set(k,v)},
        removeItem(k){window.__legacy.delete(k)}
      }});
      Object.defineProperty(window, "sessionStorage", { value: {
        getItem(k){return window.__session.get(k)??null}, setItem(k,v){window.__session.set(k,String(v))},
        removeItem(k){window.__session.delete(k)}
      }});
      window.fetch = (url, options) => parent[${JSON.stringify(fixtureName)}].fetch(${JSON.stringify(account)}, url, options);
      Object.defineProperty(window, "indexedDB", {value: {open(){
        ${denied ? 'throw new DOMException("Synthetic denied", "SecurityError")'
          : `return parent[${JSON.stringify(fixtureName)}].open(${JSON.stringify(`${prefix}-${device}`)})`}
      }}});
      </script>`;
    frame.srcdoc = html ? html.replace("<head>", `<head>${setup}`) : `<!doctype html><html><head>${setup}
      <script src="assets/study-sync.js" defer></script></head><body>${header}
      <div class="layout"><details class="page-contents"><summary>Contents</summary></details><main>
      <p class="eyebrow">Study guide</p><article class="study-article"><h1>Study guide</h1>
      <section data-learning-panel><a data-continue-learning href="#">Start learning</a></section>
      </article></main></div>
      <button data-complete-lesson>Mark complete</button>
      </body></html>`;
    const loaded = new Promise((resolve) => { frame.onload = resolve; });
    document.body.append(frame);
    await loaded;
    const storage = await frame.contentWindow.AI200Sync.ready;
    await pause(0);
    return { frame, window: frame.contentWindow, document: frame.contentDocument, storage, loads: () => loads,
      state: () => frame.contentWindow.AI200Sync.state,
      authRedirects: () => [...frame.contentWindow.__authRedirects] };
  }
  const raw = (completed) => JSON.stringify({ schema: 1, completed, lastLesson: null, highlights: true });
  const key = "ai200.learning.v1";
  const readingKey = "ai200.reading.v1";
  const position = (fraction) => ({ section: "s", label: "S", fraction, atTop: false, updatedAt: 5 });
  const reading = (bookmarks, positions) => JSON.stringify({ schema: 1, bookmarks, positions, lastPage: null });
  const bookmark = { page: "02-study-guide.html", section: "s", label: "S", createdAt: 1 };
  const requestsFor = (account) => requests.filter((item) => item.account === account);
  try {
    const local = await mount("synthetic-local", "local");
    local.window.AI200Sync.open();
    const localPrivacy = local.document.querySelector("[data-sync-data]");
    assert(localPrivacy.matches("section[aria-labelledby]") && localPrivacy.checkVisibility()
      && localPrivacy.textContent.includes("Nothing syncs") && !localPrivacy.querySelector("button, summary")
      && !local.document.querySelector("[data-sync-export-browser]")
      && !local.document.querySelector("[data-sync-data-controls]"),
    "The local panel should show a privacy note without account actions or browser exports.");
    local.frame.remove();

    const anonymous = await mount(null, "anonymous");
    assert(anonymous.state() === "signed-out", "A visitor without a session was not treated as signed out.");
    const profile = anonymous.document.querySelector("[data-sync-account]");
    assert(!profile.hidden && profile.getAttribute("aria-label") === "Sign in to sync progress",
      "The signed-out profile button is not labelled for sign-in.");
    assert(requestsFor(null).every((item) => item.path === "/api/session"), "A signed-out visitor made non-session requests.");
    const invitation = anonymous.document.querySelector(".sync-invitation");
    assert(invitation && invitation.textContent.includes("never receive your password"), "The sign-in invitation is missing or misleading.");
    assert(invitation === anonymous.document.querySelector(".layout").firstElementChild
      && !invitation.closest("main"), "The sign-in banner must precede Contents and all Guide content.");
    sessionAccounts.set("synthetic-delayed", null);
    const delayedSession = await mount("synthetic-delayed", "delayed");
    sessionAccounts.set("synthetic-delayed", "synthetic-delayed");
    await wait(() => delayedSession.state() === "synced", 4000);
    assert(delayedSession.authRedirects().length === 0 && !delayedSession.document.querySelector(".sync-invitation"),
      "A delayed valid session did not replace the stale signed-out invitation.");
    delayedSession.frame.remove();
    sessionAccounts.set("synthetic-foreground", null);
    const foregroundSession = await mount("synthetic-foreground", "foreground");
    await wait(() => requestsFor("synthetic-foreground").filter((item) => item.path === "/api/session").length >= 2, 4000);
    sessionAccounts.set("synthetic-foreground", "synthetic-foreground");
    const foregroundNow = foregroundSession.window.Date.now.bind(foregroundSession.window.Date);
    foregroundSession.window.Date.now = () => foregroundNow() + 31000;
    foregroundSession.window.dispatchEvent(new foregroundSession.window.Event("pageshow"));
    await wait(() => foregroundSession.state() === "synced", 4000);
    assert(foregroundSession.authRedirects().length === 0
      && !foregroundSession.document.querySelector(".sync-invitation"),
    "Returning to the foreground did not refresh a signed-out session.");
    foregroundSession.frame.remove();
    for (const width of [320, 390, 1440]) {
      anonymous.frame.style.width = `${width}px`;
      for (const scale of [1, 1.5]) {
        anonymous.document.documentElement.style.setProperty("--text-size-scale", scale);
        for (const theme of ["light", "dark"]) {
          anonymous.document.documentElement.dataset.theme = theme;
          await pause(40);
          const style = anonymous.window.getComputedStyle(invitation);
          const mainStyle = anonymous.window.getComputedStyle(anonymous.document.querySelector("main"));
          const box = invitation.getBoundingClientRect();
          assert(style.backgroundColor !== mainStyle.backgroundColor
            && style.borderLeftWidth === style.borderTopWidth && style.borderRightWidth === style.borderTopWidth,
          `${width}px/${scale}/${theme}: the sign-in banner loses its background or has a heavy edge.`);
          assert(box.width > 0 && box.right <= width && anonymous.document.documentElement.scrollWidth <= width
            && box.height <= (width >= 1440 ? 140 : 420),
          `${width}px/${scale}/${theme}: the sign-in banner is oversized or overflows.`);
          for (const button of invitation.querySelectorAll("button")) {
            const bounds = button.getBoundingClientRect();
            assert(bounds.width >= 44 && bounds.height >= 44 && bounds.right <= box.right,
              "The sign-in banner clips an action or loses its touch target.");
          }
        }
      }
    }
    if (invitationOnly) return { passed: true, checks: "sign-in invitation layout, border, and touch targets" };
    invitation.querySelector("[data-sync-invite-open]").click();
    assert(anonymous.document.querySelector("dialog").open, "The banner's sign-in action does not open Account.");
    anonymous.document.querySelector("[data-sync-close]").click();
    anonymous.frame.style.width = "320px";
    profile.click();
    const sheet = anonymous.document.querySelector("dialog");
    const box = sheet.getBoundingClientRect();
    const probe = anonymous.document.createElement("div");
    probe.style.cssText = "position:fixed;inset:0;visibility:hidden";
    anonymous.document.body.append(probe);
    const { width, height } = probe.getBoundingClientRect();
    probe.remove();
    assert(box.left > 0 && box.right < width && box.top > 0 && box.bottom < height
      && Math.abs(box.left + box.right - width) <= 2 && Math.abs(box.top + box.bottom - height) <= 2,
    `${width}x${height}: Sign-in is not centered (${box.left}, ${box.top}, ${box.right}, ${box.bottom}).`);
    assert(sheet.open && sheet.textContent.includes("Changes are saved in this browser only."), "Signed-out saving was not explained.");
    await anonymous.storage.setItem(readingKey, reading([bookmark], {}));
    assert(anonymous.storage.getItem(readingKey) === reading([bookmark], {}), "Signed-out changes were not saved locally.");
    const signedOutPrivacy = sheet.querySelector("[data-sync-data]");
    assert(signedOutPrivacy.checkVisibility() && signedOutPrivacy.textContent.includes("not your name, email or photo")
      && !sheet.querySelector("[data-sync-data-controls]"), "Signed-out privacy or account action visibility is incorrect.");
    assert(sheet.querySelector("[data-sync-login]").href.includes("/.auth/login/aad?post_login_redirect_uri="), "The sign-in link is missing.");
    assert(writes === 0, "Anonymous saving uploaded data.");
    sheet.querySelector("[data-sync-close]").click();
    await wait(() => anonymous.document.activeElement === profile, 1000).catch(() => { throw new Error("Closing the account panel did not return focus to the profile button."); });
    anonymous.document.querySelector("[data-sync-invite-dismiss]").click();
    assert(!anonymous.document.querySelector(".sync-invitation")
      && JSON.parse(anonymous.window.__legacy.get("ai200.sync-invite.v1")).dismissed === true, "Dismissing the invitation was not remembered.");
    assert(anonymous.window.__legacy.get("ai200.learning.v1") === legacy
      && anonymous.document.activeElement.matches("[data-continue-learning]"),
    "Dismissing the banner changed study data or lost keyboard focus.");

    const a = await mount("synthetic-a", "one");
    assert(writes === 0, "Sign-in automatically uploaded browser-only records.");
    assert(a.state() === "synced", "A signed-in cold start did not finish loading.");
    assert(requestsFor("synthetic-a").map((item) => item.path).join() === "/api/session,/api/records", "A cold start made more than one session and one record request.");
    const button = a.document.querySelector("[data-sync-account]");
    assert(button.querySelector("[data-sync-avatar]").textContent === "SS"
      && button.getAttribute("aria-label") === "Account for Synthetic synthetic-a, all changes saved", "The signed-in avatar, name or status is wrong.");
    button.click();
    assert(a.document.querySelector("dialog").open && a.document.querySelector("[data-sync-identity]").textContent === "Synthetic synthetic-a"
      && a.document.querySelector("[data-sync-status]").textContent === "All changes saved."
      && !a.document.querySelector("[data-sync-retry]"), "The signed-in panel is missing identity, status or still offers manual sync.");
    const email = a.document.querySelector("[data-sync-identity]").nextElementSibling;
    assert(email.matches("[data-sync-email]") && email.checkVisibility() && email.textContent === "synthetic-a@example.test",
      "The signed-in email is not visible below the display name.");
    assert(anonymous.document.querySelector("[data-sync-email]").hidden, "A signed-out account shows an email row.");
    a.document.querySelector("[data-sync-close]").click();
    await a.storage.setItem(key, raw(["first"]));
    assert(a.state() === "saving", "A local change did not show that it is waiting to save.");
    await wait(() => records.get("synthetic-a")?.get(key)?.raw === raw(["first"]));
    await wait(() => a.state() === "synced");
    const b = await mount("synthetic-a", "two");
    assert(b.storage.getItem(key) === raw(["first"]), "A second browser did not receive synced data.");

    const batch = await mount("synthetic-batch", "batch");
    const before = writes;
    for (const value of ["x1", "x2", "x3"]) await batch.storage.setItem(key, raw([value]));
    await wait(() => writes === before + 1);
    await pause(2600);
    assert(writes === before + 1 && records.get("synthetic-batch").get(key).raw === raw(["x3"]), "Rapid changes were not coalesced into one upload.");
    await batch.storage.setItem(readingKey, reading([], { "a.html": position(0.1) }));
    await wait(() => records.get("synthetic-batch").has(readingKey));
    const afterFirstReading = writes;
    await batch.storage.setItem(readingKey, reading([], { "a.html": position(0.5) }));
    await pause(3500);
    assert(writes === afterFirstReading && batch.state() === "saving",
      `Reading-position changes were uploaded more than once a minute (writes ${writes - afterFirstReading} extra, state ${batch.state()}).`);
    await batch.storage.setItem(readingKey, reading([bookmark], { "a.html": position(0.6) }));
    await wait(() => writes === afterFirstReading + 1);
    assert(records.get("synthetic-batch").get(readingKey).raw === reading([bookmark], { "a.html": position(0.6) }), "A bookmark did not carry the latest position with it.");

    const inflight = await mount("synthetic-inflight", "inflight");
    let release;
    holdPut = new Promise((resolve) => { release = resolve; });
    const beforeInflight = writes;
    await inflight.storage.setItem(readingKey, reading([], { "a.html": position(0.1) }));
    await wait(() => writes === beforeInflight + 1);
    await inflight.storage.setItem(readingKey, reading([], { "a.html": position(0.5) }));
    release();
    await pause(3500);
    assert(writes === beforeInflight + 1 && inflight.state() === "saving",
      `A reading position changed during an upload was sent early (${writes - beforeInflight - 1} extra writes, state ${inflight.state()}).`);
    holdPut = new Promise((resolve) => { release = resolve; });
    await inflight.storage.setItem(readingKey, reading([bookmark], { "a.html": position(0.6) }));
    await wait(() => writes === beforeInflight + 2);
    Object.defineProperty(inflight.document, "hidden", { value: true });
    let captureFinished = false;
    inflight.window.AI200Sync.onLeaveCapture(async () => {
      await inflight.storage.setItem(readingKey, reading([bookmark], { "a.html": position(0.7) }));
      captureFinished = true;
    });
    inflight.document.dispatchEvent(new inflight.window.Event("visibilitychange"));
    await wait(() => captureFinished);
    assert(writes === beforeInflight + 2, "Background upload raced the in-flight upload.");
    release();
    await wait(() => writes === beforeInflight + 3);
    const lastWrite = requestsFor("synthetic-inflight").filter(({ method }) => method === "PUT").at(-1);
    assert(lastWrite.keepalive && records.get("synthetic-inflight").get(readingKey).raw === reading([bookmark], { "a.html": position(0.7) }),
      "Background sync did not send the final captured position with keepalive after the in-flight upload.");
    const sessionCache = batch.window.sessionStorage.getItem("ai200.sync.session.v1");
    assert(sessionCache && !sessionCache.includes("accessToken"), "The signed-in session was not cached for page navigation.");
    const requestsBefore = requests.length;
    const warm = await mount("synthetic-batch", "batch", { session: sessionCache });
    await pause(400);
    assert(warm.state() === "synced" && requests.length === requestsBefore, "A page load right after a sync made network requests.");
    assert(warm.storage.getItem(key) === raw(["x3"]), "A warm start did not show cached account data immediately.");

    const offlineKey = "ai200.sync.offline-account.v1";
    batch.window.AI200Sync.open();
    const privacy = batch.document.querySelector("[data-sync-data]");
    assert(privacy.checkVisibility() && !privacy.querySelector("summary, button")
      && privacy.textContent.includes("never receive your password")
      && privacy.querySelector("[data-sync-cache-privacy]").checkVisibility()
      && privacy.textContent.includes("A copy stays in this browser"),
    "Privacy information should be visible without expanding anything.");
    batch.document.querySelector("[data-sync-close]").click();
    assert(batch.window.__legacy.get(offlineKey) === "synthetic-batch", "Verified sign-in did not enable offline progress.");
    const optedOut = await mount("synthetic-batch", "batch", { offlineAccount: "!" });
    assert(optedOut.window.__legacy.get(offlineKey) === "!", "Verified sign-in silently restored revoked offline access.");
    const deviceOnly = await mount(null, "batch", { offlineAccount: batch.window.__legacy.get(offlineKey) });
    assert(deviceOnly.state() === "device" && deviceOnly.storage.getItem(key) === raw(["x3"]),
      "A signed-out cold launch did not load trusted-device progress.");
    assert(deviceOnly.authRedirects().length === 1
      && deviceOnly.authRedirects()[0].includes("/.auth/login/aad?post_login_redirect_uri="),
    "A trusted account did not get one silent Microsoft sign-in recovery attempt.");
    const recoveryAttempt = deviceOnly.window.sessionStorage.getItem("ai200.sync.session.v1");
    const boundedRetry = await mount(null, "batch", { session: recoveryAttempt,
      offlineAccount: batch.window.__legacy.get(offlineKey) });
    assert(boundedRetry.state() === "device" && boundedRetry.authRedirects().length === 0,
      "A failed silent sign-in recovery looped on the next page load.");
    const explicitSignOut = await mount(null, "batch", { offlineAccount: "!",
      authRecoveryOptOut: "1" });
    assert(explicitSignOut.state() === "signed-out" && explicitSignOut.authRedirects().length === 0,
      "An explicit sign-out did not suppress automatic authentication recovery.");
    explicitSignOut.window.AI200Sync.open();
    explicitSignOut.document.querySelector("[data-sync-login]").click();
    assert(explicitSignOut.window.__legacy.get("ai200.sync.auth-recovery-optout.v1") === undefined
      && explicitSignOut.authRedirects().length === 1,
    "Choosing Sign in did not re-enable authentication recovery.");
    const returnedFromRecovery = await mount("synthetic-batch", "batch", {
      session: recoveryAttempt, offlineAccount: batch.window.__legacy.get(offlineKey),
    });
    assert(returnedFromRecovery.state() === "synced" && returnedFromRecovery.authRedirects().length === 0,
      "The app did not recognize the session after the recovery redirect returned.");
    const secondDeviceTab = await mount(null, "batch", { offlineAccount: "synthetic-batch" });
    const beforeDeviceEdit = writes;
    await deviceOnly.storage.setItem(key, raw(["saved-without-session"]));
    await wait(() => secondDeviceTab.storage.getItem(key) === raw(["saved-without-session"]));
    assert(writes === beforeDeviceEdit, "A device-only edit was sent without a verified session.");
    down.add("synthetic-batch");
    const offlineRestart = await mount("synthetic-batch", "batch", { offlineAccount: "synthetic-batch" });
    assert(offlineRestart.state() === "device" && offlineRestart.storage.getItem(key) === raw(["saved-without-session"]),
      "A failed session check lost progress or the queued edit after reopening.");
    down.delete("synthetic-batch");
    offlineRestart.window.dispatchEvent(new Event("online"));
    await wait(() => records.get("synthetic-batch").get(key).raw === raw(["saved-without-session"]));
    const otherAccount = await mount("synthetic-other-device", "batch", { offlineAccount: "synthetic-batch" });
    assert(otherAccount.storage.getItem(key) === null && otherAccount.window.__legacy.get(offlineKey) === "!",
      "A different account inherited cached progress or trusted-device access.");
    assert(requests.filter((item) => item.path.startsWith("/api/records")).every((item) => item.headers["X-AI200-Account"] === item.account),
      "A record request omitted the account header.");

    const lost = await mount("synthetic-lost", "lost");
    loseNext = true;
    await lost.storage.setItem(key, raw(["lost-response"]));
    await wait(() => lost.state() === "retrying");
    const lostWrites = writes;
    lost.window.dispatchEvent(new lost.window.Event("online"));
    await wait(() => lost.state() === "synced");
    assert(writes === lostWrites && !lost.document.querySelector("[data-sync-conflicts] button"),
      "A lost response created a duplicate write or a false conflict.");

    blockWrites = true;
    await a.storage.setItem(key, raw(["device-one"]));
    await wait(() => a.state() === "retrying");
    assert(a.document.querySelector("[data-sync-status]").textContent.includes("saved on this device"), "Failed uploads did not say changes are kept on this device.");
    const restored = await mount("synthetic-a", "one");
    assert(restored.storage.getItem(key) === raw(["device-one"]), "Offline changes did not survive reloading the account cache.");
    await b.storage.setItem(key, raw(["first", "device-two"]));
    await wait(() => b.state() === "retrying");
    blockWrites = false;
    restored.window.dispatchEvent(new restored.window.Event("online"));
    await wait(() => records.get("synthetic-a")?.get(key)?.raw === raw(["device-one"]));
    b.window.dispatchEvent(new b.window.Event("online"));
    await wait(() => records.get("synthetic-a").get(key).raw === raw(["device-one", "device-two"]) && b.state() === "synced");
    assert(!b.document.querySelector("[data-sync-conflicts] button"), "Concurrent completion required a device choice.");

    const readingPhone = await mount("synthetic-reading-race", "phone");
    const readingDesktop = await mount("synthetic-reading-race", "desktop");
    const phoneSpot = reading([], { "a.html": { ...position(0.2), updatedAt: 7 } });
    await readingPhone.storage.setItem(readingKey, phoneSpot);
    await wait(() => readingPhone.state() === "synced");
    await readingDesktop.storage.setItem(readingKey, reading([], { "a.html": position(0.8) }));
    await wait(() => readingDesktop.state() === "synced");
    assert(JSON.parse(readingDesktop.storage.getItem(readingKey)).positions["a.html"].fraction === 0.2
      && !readingDesktop.document.querySelector("[data-sync-conflicts] button"), "A stale position upload did not accept the newer spot.");
    await readingPhone.storage.setItem(readingKey, reading([bookmark], {}));
    await wait(() => readingPhone.state() === "synced");
    await readingDesktop.storage.setItem(readingKey, reading([{ ...bookmark, section: "other" }], {}));
    await wait(() => readingDesktop.state() === "conflict");
    assert(!readingDesktop.document.querySelector("[data-sync-conflicts]").textContent.includes(readingKey)
      && readingDesktop.document.querySelector("[data-sync-account]").hasAttribute("data-attention"),
    "A real bookmark conflict did not show an intelligible account warning.");
    const other = await mount("synthetic-b", "one");
    assert(other.storage.getItem(key) === null, "Another account received the previous account's cache.");

    down.add("synthetic-down");
    const outage = await mount("synthetic-down", "down");
    assert(outage.state() === "unreachable" && outage.document.querySelector("[data-sync-account]").getAttribute("aria-label").includes("unavailable"),
      "A failed session check was not reported.");
    assert(outage.storage.getItem(key) === legacy, "An unreachable session hid browser-only progress.");
    let refreshed = false;
    outage.window.addEventListener("storage", (event) => { if (event.key === null) refreshed = true; });
    down.delete("synthetic-down");
    outage.window.dispatchEvent(new outage.window.Event("online"));
    await wait(() => outage.state() === "synced");
    assert(refreshed && outage.storage.getItem(key) === null, "A transient session failure did not recover without reloading.");

    expired.add("synthetic-expired");
    const lapsed = await mount("synthetic-expired", "expired");
    assert(lapsed.state() === "expired" && !lapsed.document.querySelector("[data-sync-login]").hidden, "An expired sign-in did not offer sign-in again.");
    assert(lapsed.document.querySelector("[data-sync-email]").hidden
      && !lapsed.document.querySelector("[data-sync-email]").textContent, "An expired sign-in still shows its email.");
    await lapsed.storage.setItem(key, raw(["offline-after-expiry"]));
    const expiredRequests = requestsFor("synthetic-expired").length;
    const expiredWrites = writes;
    await pause(2600);
    assert(lapsed.storage.getItem(key) === raw(["offline-after-expiry"]) && requestsFor("synthetic-expired").length === expiredRequests
      && writes === expiredWrites, "An expired sign-in kept sending requests or lost the local change.");

    changeOnce.add("synthetic-switch");
    const switching = await mount("synthetic-switch", "switch");
    await wait(() => switching.loads() >= 2);
    assert(requestsFor("synthetic-switch").every((item) => item.method !== "PUT"), "An account change wrote data before the page reloaded.");

    names.set("synthetic-xss", "<img src=x onerror=window.__xss=1> <b>Bold</b>");
    const hostile = await mount("synthetic-xss", "xss");
    assert(!hostile.document.querySelector("[data-sync-account] img, dialog img, dialog b") && hostile.window.__xss === undefined
      && hostile.document.querySelector("[data-sync-avatar]").textContent === "IB"
      && hostile.document.querySelector("[data-sync-identity]").textContent === names.get("synthetic-xss"),
    "A display name was interpreted as markup.");

    const accountPanel = await mount("synthetic-panel", "panel");
    accountPanel.document.documentElement.style.fontSize = "28px";
    accountPanel.window.AI200Sync.open();
    const sheetBox = accountPanel.document.querySelector("dialog");
    const heading = sheetBox.querySelector(".study-dialog-heading h2");
    const intro = sheetBox.querySelector(".study-dialog-intro");
    assert(heading && intro && Math.abs(intro.getBoundingClientRect().top - heading.getBoundingClientRect().bottom - 14) <= 0.5,
      "Account does not have a .5rem title-to-summary gap at 28px root text size.");
    const body = sheetBox.querySelector(".study-dialog-body");
    const bodyFont = parseFloat(accountPanel.window.getComputedStyle(sheetBox).fontSize);
    assert(body && Math.abs(body.getBoundingClientRect().top - heading.parentElement.getBoundingClientRect().bottom - bodyFont) <= 0.5,
      "Account does not have the shared 1em gap above its content.");
    assert(sheetBox.open && sheetBox.querySelector("[data-sync-logout]").checkVisibility()
      && !sheetBox.querySelector("[data-sync-device], [data-sync-offline], [data-sync-data-controls], [data-sync-export], [data-sync-clear], [data-sync-cache], [data-sync-import], input[type=file]"),
    "The signed-in Account panel must keep sign-out without offline settings or data-management actions.");
    const sheetRight = sheetBox.getBoundingClientRect().right;
    const offenders = [...sheetBox.querySelectorAll("*")]
      .filter((element) => element.checkVisibility() && (element.getBoundingClientRect().right > sheetRight + 0.5
        || element.scrollWidth > element.clientWidth + 1))
      .slice(0, 4).map((element) => `${element.tagName.toLowerCase()}.${element.className || element.getAttribute("data-sync-title") || ""}`);
    assert(accountPanel.document.documentElement.scrollWidth <= 320 && sheetBox.scrollWidth <= sheetBox.clientWidth,
      `Account controls overflow at 320px with enlarged text: ${offenders.join(", ")} (${accountPanel.document.documentElement.scrollWidth}, ${sheetBox.scrollWidth}/${sheetBox.clientWidth}).`);

    const denied = await mount("synthetic-a", "denied", { denied: true });
    let failed = false;
    try { denied.storage.getItem(key); } catch { failed = true; }
    assert(failed && denied.state() === "storage", "Denied account storage substituted a success-shaped empty state.");
    await mount("synthetic-corrupt", "corrupt");
    const connection = [...connections].find((item) => item.name === `${prefix}-corrupt`);
    await new Promise((resolve, reject) => {
      const transaction = connection.transaction("accounts", "readwrite");
      transaction.objectStore("accounts").put({ account: "synthetic-corrupt", schema: 1,
        data: { [key]: { raw: 7, etag: null } } });
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(transaction.error);
    });
    const damaged = await mount("synthetic-corrupt", "corrupt");
    failed = false;
    try { damaged.storage.getItem(key); } catch { failed = true; }
    assert(failed && damaged.state() === "storage", "A corrupt account cache substituted a success-shaped empty state.");

    const lesson = await (await fetch("guide-11-azure-container-registry-and-acr-tasks-c1-c2.html",
      { cache: "no-store" })).text();
    const guide = await (await fetch("02-study-guide.html", { cache: "no-store" })).text();
    const freshGuide = await mount(null, "fresh-guide", { html: guide, fresh: true });
    const progress = freshGuide.document.querySelector("[data-overall-progress]");
    await wait(() => progress.textContent.startsWith("0 of "));
    assert(freshGuide.document.querySelector(".learning-issue").hidden
      && freshGuide.document.querySelector("[data-continue-learning]").checkVisibility()
      && freshGuide.document.querySelector(".sync-invitation").checkVisibility(),
    "A new signed-out reader should see zero local progress, a start link, and the sign-in invitation.");
    const summary = freshGuide.document.querySelector(".guide-context > summary");
    const marker = () => freshGuide.window.getComputedStyle(summary, "::before");
    const collapsedMarker = marker().transform;
    assert(collapsedMarker !== "none" && marker().width !== "0px", "The Guide disclosure is missing its custom marker.");
    summary.focus();
    summary.click();
    assert(summary.parentElement.open && marker().transform !== collapsedMarker
      && freshGuide.document.activeElement === summary, "The Guide disclosure did not keep focus or indicate that it opened.");
    const ui = await mount("synthetic-ui", "ui-one", { html: lesson });
    const lessonButton = ui.document.querySelector("[data-sync-account]");
    assert(lessonButton && !lessonButton.hidden && lessonButton.getAttribute("aria-label").startsWith("Account for Synthetic")
      && ui.document.documentElement.scrollWidth <= 320, "The lesson header does not show the signed-in profile button within 320px.");
    const paragraph = [...ui.document.querySelectorAll(".official-unit p")].find((item) => item.textContent.trim().length > 60);
    const range = ui.document.createRange();
    range.selectNodeContents(paragraph);
    ui.window.getSelection().removeAllRanges();
    ui.window.getSelection().addRange(range);
    ui.document.dispatchEvent(new ui.window.Event("selectionchange"));
    ui.document.querySelector("[data-save-personal]").click();
    await wait(() => ui.document.querySelector("[data-personal-count]").textContent === "1");
    await wait(() => [...records.get("synthetic-ui").keys()].some((item) => item.startsWith("ai200.annotations.v1:")));
    ui.window.dispatchEvent(new ui.window.Event("wheel"));
    ui.window.scrollTo({ top: 1500, behavior: "instant" });
    ui.window.dispatchEvent(new ui.window.Event("scroll"));
    await wait(() => Object.values(JSON.parse(records.get("synthetic-ui")?.get("ai200.reading.v1")?.raw || "{}")
      .positions || {}).some((item) => !item.atTop));
    ui.document.querySelector(".bookmark-current").click();
    await wait(() => ui.document.querySelector(".bookmark-current").getAttribute("aria-pressed") === "true");
    ui.document.querySelector("[data-complete-lesson]").click();
    await wait(() => JSON.parse(records.get("synthetic-ui")?.get(key)?.raw || "{}").completed?.length === 1);
    const secondUi = await mount("synthetic-ui", "ui-two", { html: lesson });
    await wait(() => secondUi.window.scrollY > 1000);
    assert(secondUi.document.querySelector("[data-personal-count]").textContent === "1"
      && secondUi.document.querySelector(".bookmark-current").getAttribute("aria-pressed") === "true",
    "Real lesson controls did not restore account highlights and bookmarks in a second browser.");
    const prompt = (device) => device.document.querySelector(".study-handoff");
    assert(!prompt(ui).open && !prompt(secondUi).open, "Initial sync or an acknowledged save offered a handoff.");
    const putCount = () => requestsFor("synthetic-ui").filter((request) => request.method === "PUT").length;
    const pulls = () => requestsFor("synthetic-ui").filter((request) => request.method === "GET" && request.path === "/api/records").length;
    const beforePosition = ui.window.scrollY;
    const beforeWrites = putCount();
    secondUi.window.dispatchEvent(new secondUi.window.Event("wheel"));
    secondUi.window.scrollTo({ top: 2400, behavior: "instant" });
    Object.defineProperties(secondUi.document, {
      hidden: { value: true, configurable: true }, visibilityState: { value: "hidden", configurable: true },
    });
    secondUi.document.dispatchEvent(new secondUi.window.Event("visibilitychange"));
    await wait(() => putCount() > beforeWrites);
    await wait(() => secondUi.state() === "synced");
    assert(requestsFor("synthetic-ui").filter(({ method }) => method === "PUT").at(-1).keepalive,
      "Leaving a lesson before the scroll debounce did not capture and upload the final position.");
    delete secondUi.document.hidden;
    delete secondUi.document.visibilityState;
    ui.window.AI200Sync.open();
    const beforePulls = pulls();
    ui.document.dispatchEvent(new ui.window.Event("visibilitychange"));
    await wait(() => pulls() > beforePulls);
    await pause(100);
    assert(!prompt(ui).open, "The sync handoff opened over Account.");
    ui.document.querySelector("[data-sync-close]").click();
    await wait(() => prompt(ui).open);
    assert(ui.window.scrollY === beforePosition && !prompt(secondUi).open,
      `Incoming progress moved the reader (${beforePosition} to ${ui.window.scrollY}) or prompted the sending device (${prompt(secondUi).open}).`);
    const resume = prompt(ui).querySelector("a");
    const notNow = prompt(ui).querySelector("button");
    assert(prompt(ui).matches(":modal") && ui.document.activeElement === notNow,
      "The handoff should be modal and start focus on Not now.");
    for (const [width, scale, theme] of [[320, "1", "light"], [1100, "1", "dark"], [320, "1.5", "dark"], [320, "1", "light"]]) {
      ui.frame.style.width = `${width}px`;
      ui.document.documentElement.style.setProperty("--text-size-scale", scale);
      ui.document.documentElement.dataset.theme = theme;
      const bounds = prompt(ui).getBoundingClientRect();
      const contentWidth = ui.document.body.getBoundingClientRect().width;
      assert(Math.abs(bounds.left + bounds.width / 2 - contentWidth / 2) < 2
        && Math.abs(bounds.top + bounds.height / 2 - ui.window.innerHeight / 2) < 2,
      "The handoff is not centered in the viewport.");
      assert(notNow.getBoundingClientRect().right <= resume.getBoundingClientRect().left
        && resume.classList.contains("ui-primary"), "Not now must precede the primary action visually.");
    }
    resume.click();
    assert(Math.abs(ui.window.scrollY - secondUi.window.scrollY) < 4 && !prompt(ui).open,
      "Resume here did not jump to the synced reading position.");
    const pullCount = pulls();
    ui.window.dispatchEvent(new ui.window.Event("online"));
    await wait(() => pulls() > pullCount);
    await pause(100);
    assert(!prompt(ui).open, "A repeat pull reopened handled progress.");
    const completeCount = putCount();
    ui.document.querySelector("[data-complete-lesson]").click();
    await wait(() => putCount() > completeCount);
    secondUi.window.dispatchEvent(new secondUi.window.Event("online"));
    await wait(() => secondUi.document.querySelector("[data-complete-lesson]").getAttribute("aria-pressed") === "false");
    assert(!prompt(secondUi).open, "Synced completion interrupted reading with a dialog.");
    for (const { contentWindow } of frames) {
      if (!contentWindow.__legacy) continue;
      const expected = contentWindow === freshGuide.window ? undefined : legacy;
      assert(contentWindow.__legacy.get(key) === expected, "Browser-only originals were changed.");
    }
    return { passed: true, checks: "account UI and isolation, request budget and position throttling, durable offline queue, lost responses, automatic completion and reading merges, explicit bookmark conflicts, expired sign-in and reconnect, real lesson sync across two browsers, centered reading-only handoff, quiet completion updates, denied/corrupt storage, legacy preservation" };
  } finally {
    for (const frame of frames) frame.remove();
    for (const connection of connections) connection.close();
    for (const name of databases) await new Promise((resolve, reject) => {
      const deletion = indexedDB.deleteDatabase(name);
      deletion.onsuccess = resolve;
      deletion.onerror = () => reject(deletion.error);
      deletion.onblocked = () => reject(new Error("Synthetic database cleanup was blocked."));
    });
    delete window[fixtureName];
  }
};
