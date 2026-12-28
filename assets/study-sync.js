(function () {
  "use strict";

  const READING_KEY = "ai200.reading.v1";
  const LEARNING_KEY = "ai200.learning.v1";
  const knownKey = (key) => typeof key === "string" && (key === READING_KEY || key === LEARNING_KEY
    || /^ai200\.annotations\.v1:[a-zA-Z0-9._:-]+$/.test(key));
  // Every network decision is derived from these values so the request budget stays reviewable.
  const timing = Object.freeze({
    pullInterval: 120000, activeWindow: 900000, revisitAfter: 30000, saveDelay: 2000,
    foregroundDelay: 2000, foregroundMinGap: 5000,
    positionInterval: 60000, sessionTtl: 600000, sessionRecoveryDelay: 2000,
    sessionRecoveryInterval: 30000, backoffStart: 30000, backoffMax: 300000,
  });

  function positionOnly(previousRaw, raw) {
    try {
      const before = JSON.parse(previousRaw);
      const after = JSON.parse(raw);
      return Array.isArray(before.bookmarks) && Array.isArray(after.bookmarks)
        && JSON.stringify(before.bookmarks) === JSON.stringify(after.bookmarks)
        && Object.keys(before.positions || {}).every((page) => Object.hasOwn(after.positions || {}, page));
    } catch { return false; }
  }

  const saveDue = (lazy, now, lastPositionFlushAt) => lazy
    ? Math.max(now + timing.saveDelay, lastPositionFlushAt + timing.positionInterval)
    : now + timing.saveDelay;

  // A pending record without a due time (loaded, imported or conflict-resolved) is due immediately.
  const dueAt = (record) => Number.isFinite(record.pending?.dueAt) ? record.pending.dueAt : 0;
  const flushable = (data, now, all = false) => Object.entries(data)
    .find(([, record]) => record.pending && !record.conflict && (all || dueAt(record) <= now));
  function nextDue(data) {
    let earliest = null;
    for (const record of Object.values(data)) {
      if (!record.pending || record.conflict) continue;
      earliest = earliest === null ? dueAt(record) : Math.min(earliest, dueAt(record));
    }
    return earliest;
  }

  function backoffDelay(failures, retryAfterSeconds, random = Math.random) {
    if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) return Math.min(3600000, retryAfterSeconds * 1000);
    const base = Math.min(timing.backoffMax, timing.backoffStart * 2 ** Math.max(0, failures - 1));
    return Math.round(base * (0.75 + random() * 0.5));
  }

  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const newOperationId = () => crypto.randomUUID();

  function mergeProgress(key, baseRaw, localRaw, remoteRaw) {
    if ((key !== READING_KEY && key !== LEARNING_KEY) || localRaw === null || remoteRaw === null) return;
    let base, local, remote;
    try {
      [base, local, remote] = [baseRaw ?? null, localRaw, remoteRaw].map((raw) => JSON.parse(raw));
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return;
    }
    if (local?.schema !== 1 || remote?.schema !== 1 || (baseRaw != null && base?.schema !== 1)) return;
    if (key === LEARNING_KEY) {
      if (baseRaw === undefined) return;
      base ??= { completed: [], lastLesson: null, highlights: true };
      if (![base, local, remote].every((value) => Array.isArray(value.completed))) return;
      const completed = new Set(remote.completed);
      for (const lesson of base.completed) if (!local.completed.includes(lesson)) completed.delete(lesson);
      for (const lesson of local.completed) if (!base.completed.includes(lesson)) completed.add(lesson);
      return JSON.stringify({ ...remote, completed: [...completed],
        lastLesson: local.lastLesson !== base.lastLesson ? local.lastLesson : remote.lastLesson,
        highlights: local.highlights !== base.highlights ? local.highlights : remote.highlights });
    }
    // Older queued edits did not retain a base. Reconcile their positions only if bookmarks agree.
    if (baseRaw === undefined && !same(local.bookmarks, remote.bookmarks)) return;
    base ??= { bookmarks: baseRaw === undefined ? remote.bookmarks : [], positions: {} };
    if (![base, local, remote].every((value) => Array.isArray(value.bookmarks)
      && value.positions && typeof value.positions === "object" && !Array.isArray(value.positions))) return;
    const localBookmarks = !same(local.bookmarks, base.bookmarks);
    if (localBookmarks && !same(remote.bookmarks, base.bookmarks) && !same(local.bookmarks, remote.bookmarks)) return;
    const positions = new Map(Object.entries(remote.positions));
    for (const page of new Set([...Object.keys(base.positions), ...Object.keys(local.positions)])) {
      const before = Object.hasOwn(base.positions, page) ? base.positions[page] : undefined;
      const mine = Object.hasOwn(local.positions, page) ? local.positions[page] : undefined;
      const other = positions.get(page);
      if (same(mine, before)) continue;
      if (!mine) positions.delete(page);
      else if (same(other, before) || (other && mine.updatedAt > other.updatedAt)) positions.set(page, mine);
    }
    const lastPage = [remote.lastPage, local.lastPage, ...positions.keys()]
      .filter((page) => positions.has(page))
      .reduce((latest, page) => latest === null || positions.get(page).updatedAt > positions.get(latest).updatedAt
        ? page : latest, null);
    return JSON.stringify({ ...remote, bookmarks: localBookmarks ? local.bookmarks : remote.bookmarks,
      positions: Object.fromEntries(positions), lastPage });
  }

  function mergeRemote(state, remote, newId = newOperationId) {
    if (!knownKey(remote?.key)) throw new Error("Unknown cloud record.");
    const local = state.data[remote.key];
    const incoming = { raw: remote.raw, etag: remote.etag };
    if (Number.isFinite(remote.updatedAt)) incoming.updatedAt = remote.updatedAt;
    // A slower, older response must not replace a newer version another tab already stored.
    if (Number.isFinite(local?.updatedAt) && Number.isFinite(remote.updatedAt) && remote.updatedAt < local.updatedAt) return;
    if (!local?.pending) {
      if (local && local.etag === remote.etag) return;
      state.data[remote.key] = incoming;
    } else if (local.pending.id === remote.operationId && local.raw === remote.raw) {
      state.data[remote.key] = incoming;
    } else if (local.pending.baseEtag !== remote.etag) {
      const sent = local.pending.sent;
      const baseRaw = sent && sent.id === remote.operationId && sent.raw === remote.raw ? sent.raw
        : local.pending.baseRaw === undefined && local.pending.baseEtag === null ? null : local.pending.baseRaw;
      const raw = mergeProgress(remote.key, baseRaw, local.raw, remote.raw);
      if (raw === undefined) local.conflict = incoming;
      else if (same(JSON.parse(raw), JSON.parse(remote.raw))) state.data[remote.key] = incoming;
      else state.data[remote.key] = { ...incoming, raw,
        pending: { id: newId(), baseEtag: remote.etag, baseRaw: remote.raw, dueAt: dueAt(local) } };
    }
  }

  function nextWork(state, now) {
    const windowEnd = state.lastInputAt + timing.activeWindow;
    const periodic = state.lastPullAt + timing.pullInterval;
    const pullAt = !state.fullyLoaded || state.forcePull ? 0 : Math.min(state.foregroundPullAt ?? Infinity,
      now < windowEnd && periodic < windowEnd ? periodic : Infinity);
    const flushAt = state.flushAt === null ? Infinity : state.flushAt;
    const earliest = Math.min(pullAt, flushAt);
    if (!Number.isFinite(earliest)) return { at: null, pull: false, flush: false };
    const at = Math.max(earliest, state.retryAt || 0);
    return { at, pull: pullAt <= at, flush: flushAt <= at };
  }

  function initials(name) {
    const words = String(name || "").trim().split(/\s+/u).filter(Boolean);
    const first = (word) => Array.from(word).find((character) => /[\p{L}\p{N}]/u.test(character));
    return [first(words[0] || ""), words.length > 1 ? first(words[words.length - 1]) : undefined]
      .filter(Boolean).map((character) => character.toLocaleUpperCase()).join("");
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { timing, knownKey, positionOnly, saveDue, flushable, nextDue, backoffDelay, mergeRemote, nextWork, initials };
  }
  if (typeof document === "undefined") return;

  class SyncActionError extends Error {}
  class AccountChangedError extends Error {}
  class RequestError extends Error {
    constructor(message, { status = 0, code = "", retryAfter = NaN } = {}) {
      super(message);
      this.status = status;
      this.code = code;
      this.retryAfter = retryAfter;
    }
  }

  const icon = (paths) => `<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const personIcon = icon('<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>');
  const closeIcon = icon('<path d="m6 6 12 12M18 6 6 18"/>');
  const copy = {
    signIn: "You can study and save on this device without signing in. Sign in with Microsoft to sync your progress, bookmarks and highlights across devices.",
    privacy: "Microsoft handles sign-in; we never receive your password. The study database stores synced records under an account ID, not your name, email or photo. Browser-only progress, exam attempts, theme and text size never sync.",
    localPrivacy: "Nothing syncs on this site. Clearing its browser data removes your saved progress and preferences.",
    cachePrivacy: "Signing out hides your account progress. A copy stays in this browser.",
    notConfigured: "Sign-in isn't set up for this site, so your study data stays in this browser.",
  };
  const messages = {
    checking: "Checking sign-in...",
    local: "This local preview saves study data only in this browser.",
    "signed-out": "Not signed in. Changes are saved in this browser only.",
    unreachable: "We couldn't check your sign-in. We'll try again when the connection is available.",
    expired: "Your sign-in expired. Your changes are saved on this device. Sign in again to keep syncing.",
    conflict: "Another device changed the same item. Both versions are kept. Choose which one to use below.",
    offline: "You're offline. Changes are saved on this device and will sync when you reconnect.",
    retrying: "We couldn't reach the study service. Your changes are saved on this device and we'll retry automatically.",
    loading: "Loading your saved progress...",
    saving: "Saving changes...",
    synced: "All changes saved.",
  };
  const shortStatus = {
    synced: "all changes saved", saving: "saving changes", loading: "loading progress", offline: "offline, changes saved on this device",
    retrying: "retrying sync", conflict: "needs attention, a conflict is waiting", expired: "needs attention, sign-in expired",
    storage: "needs attention, storage problem",
  };
  const attentionStates = new Set(["conflict", "expired", "storage"]);
  const hostname = new URL(document.baseURI).hostname;
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  const sessionCacheKey = "ai200.sync.session.v1";
  const offlineAccountKey = "ai200.sync.offline-account.v1";
  const authRecoveryOptOutKey = "ai200.sync.auth-recovery-optout.v1";
  const inviteKey = "ai200.sync-invite.v1";
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const button = document.querySelector("[data-sync-account]");
  const buttonAvatar = button?.querySelector("[data-sync-avatar]");
  const dialog = document.createElement("dialog");
  dialog.className = "study-sync-dialog";
  dialog.setAttribute("aria-labelledby", "sync-account-title");
  dialog.innerHTML = `<div class="study-dialog-heading"><h2 id="sync-account-title" data-sync-title>Account</h2>
    <button type="button" class="icon-button" data-sync-close aria-label="Close account panel" title="Close account panel" autofocus>${closeIcon}</button>
    <div class="study-dialog-intro profile-summary"><span class="profile-avatar profile-avatar-large" data-sync-avatar aria-hidden="true"></span>
      <div class="profile-identity"><p class="profile-name" data-sync-identity></p><p class="profile-email" data-sync-email hidden></p><p class="profile-status" data-sync-status role="status"></p></div></div></div>
    <div class="study-dialog-body">
    <p class="profile-context" data-sync-context hidden></p>
    <p class="profile-copy" data-sync-intro hidden></p>
    <div class="profile-actions"><a class="ui-button ui-primary" data-sync-login>Sign in with Microsoft</a>
      <button type="button" class="ui-button" data-sync-logout>Sign out</button></div>
    <div data-sync-conflicts></div>
    <section class="profile-data" data-sync-data aria-labelledby="sync-privacy-title">
      <h3 id="sync-privacy-title">Data and privacy</h3>
      <p class="profile-copy" data-sync-privacy-copy></p>
      <p class="profile-copy" data-sync-cache-privacy hidden></p>
    </section></div>`;
  document.body.append(dialog);
  const part = (name) => dialog.querySelector(`[data-sync-${name}]`);
  part("cache-privacy").textContent = copy.cachePrivacy;
  const login = part("login");
  login.addEventListener("click", () => {
    try { localStorage.removeItem(authRecoveryOptOutKey); }
    catch { status("We couldn’t remember this sign-in choice. Sign-in will continue."); }
  });

  let phase = "checking";
  let sessionCheckFailed = false;
  let session = null;
  let cache = { schema: 1, data: {} };
  let db;
  let channel;
  let supported = true;
  let cacheReady = false;
  let storageFailure = "";
  let busy = false;
  let paused = false;
  let expired = false;
  let failures = 0;
  let retryAt = 0;
  let forcePull = false;
  let foregroundPullAt = null;
  let captureOnLeave;
  let capturingLeave = false;
  let leaveFlushRequested = false;
  let fullyLoaded = false;
  let cursor = null;
  let lastPullAt = 0;
  let lastInputAt = Date.now();
  let lastPositionFlushAt = 0;
  let sending = null;
  let flushAt = null;
  let timer;
  let sessionRecoveryTimer;
  let lastSessionRecoveryAt = 0;
  let anonymousRetryScheduled = false;
  let issue = "";
  let contextMessage = "";
  let returnFocus;
  let conflictSignature = "";

  const pending = () => Object.entries(cache.data).filter(([, record]) => record.pending);
  const conflicts = () => Object.entries(cache.data).filter(([, record]) => record.conflict);
  const workState = () => ({ fullyLoaded, flushAt, forcePull, foregroundPullAt, lastPullAt, lastInputAt, retryAt });

  function syncState() {
    if (phase === "device" && !cacheReady) return "storage";
    if (phase !== "signed-in") return phase;
    if (storageFailure || !cacheReady) return "storage";
    if (expired) return "expired";
    if (conflicts().length) return "conflict";
    if (!navigator.onLine) return "offline";
    if (failures) return "retrying";
    if (!fullyLoaded) return "loading";
    if (pending().length) return "saving";
    return "synced";
  }

  function paintAvatar(element, name) {
    if (!element) return;
    const letters = initials(name);
    if (element.dataset.paint === letters && element.dataset.paint !== undefined) return;
    element.dataset.paint = letters;
    if (letters) {
      element.textContent = letters;
      element.dataset.initials = "";
    } else {
      element.innerHTML = personIcon;
      delete element.dataset.initials;
    }
  }

  function renderButton(state) {
    if (!button) return;
    const name = session?.displayName || "Microsoft account";
    const signedIn = phase === "signed-in";
    const available = !(phase === "local" && !loopback);
    const ariaName = signedIn ? `Account for ${name}${shortStatus[state] ? `, ${shortStatus[state]}` : ""}`
      : phase === "signed-out" ? "Sign in to sync progress"
        : phase === "device" ? "Account, progress saved on this device" : phase === "local" ? "Account, local preview, progress is saved in this browser only"
          : phase === "unreachable" ? "Account, sign-in status unavailable" : "Account, checking sign-in";
    button.hidden = !available;
    button.dataset.syncState = state;
    button.toggleAttribute("data-attention", attentionStates.has(state));
    button.setAttribute("aria-label", ariaName);
    paintAvatar(buttonAvatar, signedIn ? name : "");
  }

  function renderConflicts() {
    const container = part("conflicts");
    const signature = phase === "signed-in" && cacheReady ? conflicts().map(([key]) => key).join("|") : "";
    if (signature === conflictSignature) return;
    conflictSignature = signature;
    container.replaceChildren();
    if (!signature) return;
    for (const [key] of conflicts()) {
      const section = document.createElement("section");
      const description = document.createElement("p");
      const item = key === READING_KEY ? "your bookmarks or reading history" : key === LEARNING_KEY ? "your lesson progress" : "your highlights";
      description.textContent = `Another device changed ${item}. Both versions are preserved. Choosing this device's version can restore content deleted elsewhere.`;
      section.append(description);
      for (const [label, local] of [["Keep this device's version", true], ["Use the other device's version", false]]) {
        const choice = document.createElement("button");
        choice.type = "button";
        choice.className = "ui-button";
        choice.textContent = label;
        choice.addEventListener("click", () => run(async () => {
          await update((state) => {
            const entry = state.data[key];
            if (!entry?.conflict) return;
            const remote = entry.conflict;
            state.data[key] = local
              ? { ...remote, raw: entry.raw, pending: { id: newOperationId(), baseEtag: remote.etag, baseRaw: remote.raw } }
              : { raw: remote.raw, etag: remote.etag };
          });
          noteChange(false);
        }));
        section.append(choice);
      }
      container.append(section);
    }
  }

  function render() {
    const state = syncState();
    renderButton(state);
    const signedIn = phase === "signed-in";
    const name = session?.displayName || "Microsoft account";
    part("title").textContent = signedIn ? "Your account" : phase === "device" ? "Progress on this device" : phase === "local" ? "Local preview" : "Sign in to sync your progress";
    paintAvatar(part("avatar"), signedIn ? name : "");
    part("identity").textContent = signedIn ? name : "";
    part("identity").hidden = !signedIn;
    const email = signedIn && !expired && typeof session?.email === "string" ? session.email : "";
    part("email").textContent = email;
    part("email").hidden = !email;
    part("status").textContent = issue || (state === "storage" ? storageFailure || messages.unreachable : state === "device"
      ? "Your progress and changes are available on this device. Sign in with the same account to sync."
      : messages[state]);
    part("context").textContent = contextMessage;
    part("context").hidden = !contextMessage;
    const introduction = phase === "signed-out";
    part("intro").hidden = !introduction;
    part("intro").textContent = session?.enabled ? copy.signIn : copy.notConfigured;
    part("privacy-copy").textContent = phase === "local" || (introduction && !session?.enabled) ? copy.localPrivacy : copy.privacy;
    login.hidden = !supported || !session?.enabled || !(phase === "signed-out" || phase === "device" || state === "expired");
    part("logout").hidden = !signedIn && phase !== "device";
    part("cache-privacy").hidden = !(signedIn && db);
    renderConflicts();
  }

  function status(message) {
    issue = message;
    render();
  }
  function open(reason = "") {
    contextMessage = reason;
    login.href = `/.auth/login/aad?post_login_redirect_uri=${encodeURIComponent(location.pathname + location.search + location.hash)}`;
    render();
    if (!dialog.open) { returnFocus = document.activeElement === document.body ? null : document.activeElement; dialog.showModal(); }
  }
  button?.addEventListener("click", () => open());
  part("close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    contextMessage = "";
    render();
    const target = returnFocus?.checkVisibility() ? returnFocus : button?.checkVisibility() ? button : document.querySelector(".site-menu-toggle");
    target?.focus({ preventScroll: true });
  });

  async function run(action) {
    try { await action(); }
    catch (error) {
      if (error instanceof AccountChangedError) return;
      status(error instanceof SyncActionError ? error.message
        : error?.name === "NotAllowedError" ? messages.expired
          : "The study service is unavailable. Nothing was changed. Your saved data on this device is unchanged. Try again later.");
    }
  }

  async function request(url, options = {}) {
    const response = await fetch(url, { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(15000), ...options,
      headers: { "X-AI200-Account": session.account, ...options.headers } });
    let data = null;
    try { data = await response.json(); } catch { data = null; }
    if (response.status === 401) throw new DOMException("Sign-in expired. Sign in again to keep syncing.", "NotAllowedError");
    if (response.status === 409 && data?.error === "ACCOUNT_CHANGED") {
      paused = true;
      cache = { schema: 1, data: {} };
      forgetSession();
      location.reload();
      throw new AccountChangedError("The signed-in account changed.");
    }
    if (response.status === 400 && data?.error === "INVALID_CURSOR") throw new RequestError("Sync cursor rejected.", { status: 400, code: "INVALID_CURSOR" });
    if (response.status === 400) throw new SyncActionError("Study data is damaged or incompatible. Nothing was replaced.");
    if (response.status === 429) throw new RequestError("Too many sync requests.", { status: 429, retryAfter: Number(response.headers.get("Retry-After")) });
    if ((!response.ok && response.status !== 409) || data === null) throw new RequestError("Sync request failed.", { status: response.status });
    return { status: response.status, data };
  }

  function validateCache(value) {
    const object = (entry) => entry && typeof entry === "object" && !Array.isArray(entry);
    const version = (entry) => entry === null || (typeof entry === "string" && entry.length <= 200);
    const stamp = (entry) => entry === undefined || Number.isFinite(entry);
    const record = (entry) => object(entry) && (entry.raw === null || typeof entry.raw === "string") && version(entry.etag) && stamp(entry.updatedAt);
    const meta = (entry) => entry === undefined || (object(entry) && entry.complete === true
      && Number.isSafeInteger(entry.cursor) && entry.cursor >= 0 && Number.isFinite(entry.pulledAt));
    if (!object(value) || value.schema !== 1 || value.account !== session.account || !object(value.data) || !meta(value.meta)
      || !Object.entries(value.data).every(([key, entry]) => knownKey(key) && record(entry)
        && (!entry.pending || (object(entry.pending) && /^[0-9a-f-]{36}$/i.test(entry.pending.id)
          && version(entry.pending.baseEtag)
          && (entry.pending.baseRaw === undefined || entry.pending.baseRaw === null || typeof entry.pending.baseRaw === "string")
          && (!entry.pending.sent || (object(entry.pending.sent) && /^[0-9a-f-]{36}$/i.test(entry.pending.sent.id)
            && (entry.pending.sent.raw === null || typeof entry.pending.sent.raw === "string")))))
        && (!entry.conflict || record(entry.conflict)))) {
      throw new DOMException("Account cache is incompatible and has been preserved.", "DataError");
    }
  }
  function load() {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("accounts", "readonly");
      const read = transaction.objectStore("accounts").get(session.account);
      let value;
      read.onsuccess = () => {
        value = read.result || { account: session.account, schema: 1, data: {} };
        try { validateCache(value); }
        catch (error) {
          transaction.abort();
          reject(error);
        }
      };
      transaction.oncomplete = () => { cache = value; cacheReady = true; resolve(); };
      transaction.onabort = () => reject(transaction.error || new DOMException("Account cache is unavailable.", "InvalidStateError"));
      transaction.onerror = () => reject(transaction.error);
    });
  }
  function adoptMeta() {
    const meta = cache.meta;
    if (!meta) return;
    fullyLoaded = true;
    if (meta.pulledAt > lastPullAt) { lastPullAt = meta.pulledAt; cursor = meta.cursor; }
  }
  function changed(previous) {
    adoptMeta();
    render();
    for (const key of new Set([...Object.keys(previous.data), ...Object.keys(cache.data)])) {
      if ((previous.data[key]?.raw ?? null) !== (cache.data[key]?.raw ?? null)) window.dispatchEvent(new StorageEvent("storage", { key }));
    }
  }
  function update(change) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("accounts", "readwrite");
      const store = transaction.objectStore("accounts");
      let next;
      let failure;
      const read = store.get(session.account);
      read.onsuccess = () => {
        next = read.result || { account: session.account, schema: 1, data: {} };
        try { validateCache(next); change(next); store.put(next); }
        catch (error) { failure = error; transaction.abort(); }
      };
      transaction.oncomplete = () => {
        const previous = cache;
        cache = next;
        changed(previous);
        channel?.postMessage("updated");
        resolve();
      };
      transaction.onabort = () => reject(failure || transaction.error || new DOMException("Account changes were not saved.", "InvalidStateError"));
      transaction.onerror = () => reject(transaction.error);
    });
  }
  async function reload() {
    try {
      const previous = cache;
      await load();
      changed(previous);
    } catch (error) {
      cacheReady = false;
      storageFailure = describeStorage(error);
      render();
    }
  }
  function describeStorage(error) {
    return error?.name === "DataError"
      ? "The study data saved on this device is damaged or incompatible. It was preserved and nothing was uploaded or replaced. Reload to try again."
      : "This browser blocked the storage that keeps your account data on this device, so study data can't be saved. Reload to try again.";
  }

  function notifyReading(account, before, after) {
    if (before && after && before.raw === after.raw) return;
    if (!after || after.conflict || phase !== "signed-in" || session.account !== account || paused) return;
    window.dispatchEvent(new CustomEvent("ai200:remote-progress", { detail: {
      before: before?.raw ?? null, after: after.raw,
    } }));
  }

  async function pull() {
    const foreground = foregroundPullAt;
    foregroundPullAt = null;
    const delta = fullyLoaded && Number.isSafeInteger(cursor);
    const account = session.account;
    let continuation = null;
    let startCursor = null;
    let pulledAt = 0;
    try {
      do {
        const query = new URLSearchParams();
        if (delta) query.set("since", String(cursor));
        if (continuation) query.set("continuation", continuation);
        const text = query.toString();
        const page = await request(`/api/records${text ? `?${text}` : ""}`);
        const body = page.data;
        if (!Array.isArray(body.records) || !Number.isSafeInteger(body.cursor)) throw new RequestError("Unexpected sync response.");
        if (startCursor === null) startCursor = body.cursor;
        const last = !body.continuation;
        let reading;
        pulledAt = Date.now();
        await update((state) => {
          for (const remote of body.records) {
            const before = state.data[remote.key];
            mergeRemote(state, remote);
            const after = state.data[remote.key];
            if (delta && remote.key === READING_KEY && before !== after) reading = [reading ? reading[0] : before, after];
          }
          if (last) state.meta = { complete: true, cursor: startCursor, pulledAt };
        });
        flushAt = nextDue(cache.data);
        if (reading) notifyReading(account, ...reading);
        continuation = body.continuation || null;
      } while (continuation);
    } catch (error) {
      foregroundPullAt ??= foreground;
      if (error instanceof RequestError && error.code === "INVALID_CURSOR") {
        fullyLoaded = false;
        cursor = null;
        await update((state) => { delete state.meta; });
      }
      throw error;
    }
    fullyLoaded = true;
    cursor = startCursor;
    lastPullAt = pulledAt;
    forcePull = false;
  }

  async function flush({ keepalive = false, all = false } = {}) {
    const rebased = new Set();
    for (;;) {
      const entry = flushable(cache.data, Date.now(), all);
      if (!entry || paused || (!keepalive && (capturingLeave || leaveFlushRequested))) break;
      const [key, local] = entry;
      const sentId = local.pending.id;
      const account = session.account;
      const body = JSON.stringify({ key, raw: local.raw, operationId: sentId });
      // Stamped before sending so a position change made during this request is throttled from this upload.
      if (key === READING_KEY) lastPositionFlushAt = Date.now();
      sending = { key, id: sentId, raw: local.raw };
      try {
        const result = await request("/api/records", { method: "PUT", keepalive: keepalive && body.length < 60000, body,
          headers: { "Content-Type": "application/json", "X-AI200-CSRF": "1", "If-Match": local.pending.baseEtag || "new" } });
        let reading;
        await update((state) => {
          const current = state.data[key];
          if (!current?.pending) return;
          const saved = result.status === 409 ? result.data?.record : result.data;
          const settled = saved && { raw: saved.raw, etag: saved.etag, ...(Number.isFinite(saved.updatedAt) ? { updatedAt: saved.updatedAt } : {}) };
          if (result.status === 409) {
            if (saved) {
              mergeRemote(state, { ...saved, key });
              if (key === READING_KEY && current !== state.data[key] && saved.operationId !== sentId) reading = [current, state.data[key]];
            } else current.conflict = { raw: null, etag: null };
          } else if (current.pending.id === sentId) {
            state.data[key] = settled;
          } else if (current.pending.baseEtag === local.pending.baseEtag) {
            current.etag = settled.etag;
            current.updatedAt = settled.updatedAt;
            current.pending.baseEtag = settled.etag;
            current.pending.baseRaw = settled.raw;
            delete current.pending.sent;
          }
        });
        flushAt = nextDue(cache.data);
        if (reading) notifyReading(account, ...reading);
        if (result.status === 409 && cache.data[key]?.pending && !cache.data[key].conflict) {
          if (rebased.has(key)) throw new RequestError("Study progress changed again while syncing. Retrying.");
          rebased.add(key);
          if (keepalive) break;
        }
      } finally { sending = null; }
    }
    flushAt = nextDue(cache.data);
  }

  function handleFailure(error) {
    if (error instanceof AccountChangedError) return;
    if (error?.name === "NotAllowedError") {
      expired = true;
      return;
    }
    failures += 1;
    retryAt = Date.now() + backoffDelay(failures, error?.retryAfter);
    if (error instanceof SyncActionError) issue = error.message;
  }

  async function cycle({ pull: wantPull = false, flush: wantFlush = false, keepalive = false } = {}) {
    if (busy || paused || phase !== "signed-in" || !cacheReady || expired || !navigator.onLine) return false;
    busy = true;
    render();
    try {
      if (!keepalive && (wantPull || !fullyLoaded || forcePull)) await pull();
      if (wantFlush && fullyLoaded) await flush({ keepalive, all: keepalive });
      failures = 0;
      retryAt = 0;
      issue = "";
      return true;
    } catch (error) {
      handleFailure(error);
      throw error;
    } finally {
      busy = false;
      render();
      reschedule();
      if (leaveFlushRequested) flushOnLeave();
    }
  }
  const background = (options) => { void cycle(options).catch(() => {}); };

  function reschedule() {
    clearTimeout(timer);
    timer = undefined;
    if (paused || busy || document.hidden || !navigator.onLine) return;
    const now = Date.now();
    let at = null;
    if (phase === "unreachable" || (phase === "device" && sessionCheckFailed)) at = Math.max(retryAt, now);
    else if (phase === "signed-in" && cacheReady && !expired) at = nextWork(workState(), now).at;
    if (at !== null) timer = setTimeout(tick, Math.min(Math.max(0, at - now), 2147483000));
  }
  async function tick() {
    timer = undefined;
    const now = Date.now();
    if (phase === "unreachable" || (phase === "device" && sessionCheckFailed)) {
      if (retryAt <= now + 25) await connect();
      reschedule();
      return;
    }
    const work = nextWork(workState(), now);
    if (work.at === null || work.at > now + 25) { reschedule(); return; }
    try { await cycle(work); } catch { /* handleFailure recorded the retry */ }
  }
  function noteChange(lazy, due = saveDue(lazy, Date.now(), lastPositionFlushAt)) {
    if (paused) return;
    flushAt = flushAt === null ? due : Math.min(flushAt, due);
    render();
    if (document.hidden && !capturingLeave) flushOnLeave();
    else reschedule();
  }
  function revisit() {
    if (phase !== "signed-in") return;
    if (Date.now() - lastPullAt >= timing.revisitAfter) forcePull = true;
    reschedule();
  }
  function markActive() {
    const now = Date.now();
    if (now - lastInputAt < 5000) return;
    const idle = now > lastInputAt + timing.activeWindow;
    lastInputAt = now;
    if (idle) revisit();
  }
  function flushOnLeave() {
    leaveFlushRequested = false;
    if (phase !== "signed-in" || !cacheReady || !fullyLoaded || paused || expired || !navigator.onLine) return;
    if (busy || capturingLeave) {
      leaveFlushRequested = true;
      return;
    }
    if (pending().some(([, record]) => !record.conflict)) background({ flush: true, keepalive: true });
  }

  async function leave(pageHide = false) {
    if (capturingLeave) return;
    capturingLeave = true;
    try {
      await captureOnLeave?.();
    } catch (error) {
      console.warn("Could not capture the final study position.", error);
    } finally {
      capturingLeave = false;
    }
    if (document.hidden || pageHide) flushOnLeave();
    else reschedule();
  }

  const accountStorage = {
    getItem(key) {
      if (!cacheReady) throw new DOMException("Study sync could not start.", "InvalidStateError");
      return cache.data[key]?.raw ?? null;
    },
    async setItem(key, raw) {
      if (!cacheReady) throw new DOMException("Study sync could not start.", "InvalidStateError");
      if (!knownKey(key) || !(raw === null || typeof raw === "string")) throw new DOMException("Unknown study record.", "DataError");
      const expected = cache.data[key]?.raw ?? null;
      const lazy = key === READING_KEY && typeof expected === "string" && typeof raw === "string" && positionOnly(expected, raw);
      const due = saveDue(lazy, Date.now(), lastPositionFlushAt);
      await update((state) => {
        const current = state.data[key];
        if ((current?.raw ?? null) !== expected) throw new DOMException("This record changed in another tab. Retry your change.", "InvalidStateError");
        // An unsent, more urgent change to the same record must not be postponed by a later lazy one;
        // the change being uploaded right now no longer counts, because the new raw replaces it.
        const unsent = current?.pending && !(sending?.key === key && sending.id === current.pending.id);
        const earlier = unsent ? dueAt(current) : Infinity;
        const sent = current?.pending && sending?.key === key && sending.id === current.pending.id
          ? { id: sending.id, raw: sending.raw } : current?.pending?.sent;
        state.data[key] = { ...current, raw, etag: current?.etag || null,
          pending: { id: newOperationId(), baseEtag: current?.pending?.baseEtag ?? current?.etag ?? null,
            baseRaw: current?.pending ? current.pending.baseRaw : expected, dueAt: Math.min(earlier, due), ...(sent ? { sent } : {}) } };
      });
      noteChange(lazy, due);
    },
  };
  const unavailableStorage = {
    getItem() { throw new DOMException("Study sync could not check your sign-in.", "InvalidStateError"); },
    setItem() { throw new DOMException("Study sync could not check your sign-in.", "InvalidStateError"); },
  };
  const backend = () => phase === "signed-in" || phase === "device" ? accountStorage
    : phase === "checking" || (["signed-out", "unreachable"].includes(phase) && storageFailure) ? unavailableStorage : localStorage;
  const storage = { getItem: (key) => backend().getItem(key), setItem: (key, raw) => backend().setItem(key, raw) };

  function readSessionCache() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(sessionCacheKey));
      const now = Date.now();
      if (stored?.schema === 1 && Number.isFinite(stored.at) && stored.at <= now + 60000 && now - stored.at < timing.sessionTtl
        && stored.session?.enabled === true && typeof stored.session.account === "string") return stored.session;
    } catch { /* an unreadable cache only costs one session request */ }
    return null;
  }
  function forgetSession() {
    try { sessionStorage.removeItem(sessionCacheKey); } catch { /* nothing cached */ }
  }
  function offlineAccount() {
    try {
      const account = localStorage.getItem(offlineAccountKey);
      return /^[A-Za-z0-9._:-]{1,200}$/.test(account || "") ? account : null;
    } catch { return null; }
  }
  function forgetOfflineAccount() {
    if (offlineAccount()) localStorage.setItem(offlineAccountKey, "!");
  }
  function authRecoveryOptedOut() {
    try { return localStorage.getItem(authRecoveryOptOutKey) === "1"; }
    catch { return true; }
  }
  function recentRecoveryAttempt() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(sessionCacheKey));
      const now = Date.now();
      return stored?.schema === 1 && Number.isFinite(stored.recoveryAttemptAt)
        && stored.recoveryAttemptAt <= now + 60000 && now - stored.recoveryAttemptAt < timing.sessionTtl;
    } catch { return false; }
  }
  function resumeSignIn() {
    if (!navigator.onLine || phase !== "device" || !session?.account
      || offlineAccount() !== session.account || authRecoveryOptedOut() || recentRecoveryAttempt()) return false;
    try { sessionStorage.setItem(sessionCacheKey, JSON.stringify({ schema: 1, recoveryAttemptAt: Date.now() })); }
    catch { return false; }
    clearTimeout(sessionRecoveryTimer);
    sessionRecoveryTimer = undefined;
    const destination = `${location.pathname}${location.search}${location.hash}`;
    const link = document.createElement("a");
    link.href = `/.auth/login/aad?post_login_redirect_uri=${encodeURIComponent(destination)}`;
    link.hidden = true;
    link.setAttribute("aria-hidden", "true");
    document.body.append(link);
    link.click();
    link.remove();
    return true;
  }
  function scheduleSessionRecovery({ initial = false } = {}) {
    if (sessionRecoveryTimer || !navigator.onLine || authRecoveryOptedOut()) return;
    if (initial) {
      if (anonymousRetryScheduled || recentRecoveryAttempt()) return;
      anonymousRetryScheduled = true;
    } else {
      const now = Date.now();
      if (now - lastSessionRecoveryAt < timing.sessionRecoveryInterval) return;
      lastSessionRecoveryAt = now;
    }
    sessionRecoveryTimer = setTimeout(() => {
      sessionRecoveryTimer = undefined;
      if (!document.hidden && navigator.onLine && !authRecoveryOptedOut()
        && (phase === "signed-out" || phase === "device" || (phase === "signed-in" && expired))) {
        void connect({ fresh: true });
      }
    }, timing.sessionRecoveryDelay);
  }
  async function readSession({ fresh = false } = {}) {
    if (fresh) forgetSession();
    const stored = fresh ? null : readSessionCache();
    if (stored) return stored;
    if (!navigator.onLine) throw new Error("Session unavailable offline.");
    const response = await fetch("/api/session", { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Session unavailable.");
    const info = await response.json();
    if (typeof info?.enabled !== "boolean" || !(info.account === null || (typeof info.account === "string" && /^[A-Za-z0-9._:-]{1,200}$/.test(info.account)))
      || !(info.displayName === null || typeof info.displayName === "string")) throw new Error("Session unavailable.");
    if (info.account && info.enabled) {
      try { sessionStorage.setItem(sessionCacheKey, JSON.stringify({ schema: 1, at: Date.now(), session: info })); }
      catch { /* caching is optional */ }
    }
    return info;
  }
  function openDatabase() {
    return new Promise((resolve, reject) => {
      const opening = indexedDB.open("ai200.sync.v1", 1);
      opening.onupgradeneeded = () => opening.result.createObjectStore("accounts", { keyPath: "account" });
      opening.onsuccess = () => resolve(opening.result);
      opening.onerror = () => reject(opening.error);
      opening.onblocked = () => reject(new DOMException("Close other study tabs before opening sync.", "InvalidStateError"));
    });
  }

  function watchAccountCache() {
    if (channel) return;
    channel = new BroadcastChannel(`ai200.sync.v1:${session.account}`);
    channel.onmessage = () => { void reload(); };
  }

  async function connectDevice() {
    if (phase === "device") return true;
    const account = offlineAccount();
    if (!account) return false;
    session = { enabled: true, account, displayName: null };
    try {
      db = await openDatabase();
      await load();
      if (cache.meta?.complete) {
        adoptMeta();
        watchAccountCache();
        phase = "device";
        return true;
      }
    } catch (error) { storageFailure = describeStorage(error); }
    db?.close();
    db = undefined;
    cacheReady = false;
    session = null;
    return false;
  }

  async function connect({ first = false, fresh = false } = {}) {
    let info;
    const cachedSession = readSessionCache();
    try { info = await readSession({ fresh }); }
    catch {
      sessionCheckFailed = true;
      failures += 1;
      retryAt = Date.now() + backoffDelay(failures);
      if (!await connectDevice()) phase = "unreachable";
      render();
      return;
    }
    sessionCheckFailed = false;
    failures = 0;
    retryAt = 0;
    const trusted = offlineAccount();
    if (info?.account && trusted && trusted !== info.account) {
      try { forgetOfflineAccount(); }
      catch { issue = "The offline progress setting could not be cleared on this device."; }
    }
    if (info?.enabled && info.account && !cachedSession) {
      try {
        if (localStorage.getItem(offlineAccountKey) === null) localStorage.setItem(offlineAccountKey, info.account);
      } catch { issue = "This browser couldn’t remember offline access to your account progress."; }
    }
    if ((phase === "device" || phase === "signed-in")
      && (info === null || (info.account && info.account !== session.account))) {
      // Switch account/storage contexts only in a fresh document.
      location.reload();
      return;
    }
    if (info === null) {
      supported = false;
      phase = "local";
      render();
      return;
    }
    if (!info.account) {
      if (!await connectDevice()) {
        session = info;
        phase = "signed-out";
      }
      render();
      showInvitation();
      if (phase === "device") resumeSignIn();
      else if (!fresh) scheduleSessionRecovery({ initial: true });
      return;
    }
    session = info;
    try {
      db ??= await openDatabase();
      await load();
      if (cache.data[READING_KEY]?.conflict) {
        await update((state) => {
          const conflict = state.data[READING_KEY]?.conflict;
          if (conflict) mergeRemote(state, { ...conflict, key: READING_KEY });
        });
      }
      storageFailure = "";
      watchAccountCache();
      adoptMeta();
      if (pending().length) flushAt = Date.now();
    } catch (error) {
      cacheReady = false;
      storageFailure = describeStorage(error);
    }
    phase = "signed-in";
    forcePull = !fullyLoaded || Date.now() - lastPullAt >= timing.revisitAfter;
    render();
    showInvitation();
    if (cacheReady && !fullyLoaded) {
      // A first visit has nothing cached, so wait briefly for the initial pull before saved state is read.
      await Promise.race([cycle({ pull: true, flush: true }).catch(() => {}), sleep(4000)]);
    } else if (cacheReady) {
      reschedule();
    }
    if (!first) window.dispatchEvent(new StorageEvent("storage", { key: null }));
  }

  function showInvitation() {
    const existing = document.querySelector(".sync-invitation");
    if (phase !== "signed-out" || !session?.enabled) {
      existing?.remove();
      return;
    }
    const host = document.querySelector("[data-learning-panel]")?.closest(".layout");
    if (!host || existing) return;
    try { if (JSON.parse(localStorage.getItem(inviteKey))?.dismissed === true) return; } catch { /* show the invitation */ }
    const invitation = document.createElement("aside");
    invitation.className = "sync-invitation";
    invitation.setAttribute("aria-label", "Save your progress");
    invitation.innerHTML = `<p class="sync-invitation-copy"><strong>Want to keep your progress on every device?</strong>
      Sign in with Microsoft to sync progress, bookmarks and highlights. We never receive your password.</p>
      <div class="sync-invitation-actions"><button type="button" class="ui-button ui-primary" data-sync-invite-open>Sign in</button>
      <button type="button" class="ui-button" data-sync-invite-dismiss>Not now</button></div>`;
    invitation.querySelector("[data-sync-invite-open]").addEventListener("click", () => open());
    invitation.querySelector("[data-sync-invite-dismiss]").addEventListener("click", () => {
      try { localStorage.setItem(inviteKey, JSON.stringify({ schema: 1, dismissed: true })); } catch { /* dismissed for this page view */ }
      invitation.remove();
      const next = document.querySelector("[data-continue-learning]");
      (next && !next.hidden ? next : button)?.focus();
    });
    host.prepend(invitation);
  }

  async function initialize() {
    await connect({ first: true });
    reschedule();
    return storage;
  }

  part("logout").addEventListener("click", () => { void run(async () => {
    if (pending().length && !confirm("Changes are waiting to sync. Sign out anyway? They remain on this device for this account only.")) return;
    forgetOfflineAccount();
    localStorage.setItem(authRecoveryOptOutKey, "1");
    clearTimeout(sessionRecoveryTimer);
    sessionRecoveryTimer = undefined;
    paused = true;
    forgetSession();
    location.assign("/.auth/logout?post_logout_redirect_uri=/");
  }); });

  window.addEventListener("online", () => {
    retryAt = 0;
    if (phase === "device") sessionCheckFailed = true;
    if (phase === "signed-in") forcePull = true;
    render();
    reschedule();
  });
  window.addEventListener("offline", () => { render(); reschedule(); });
  window.addEventListener("storage", (event) => {
    if (phase === "device" && (event.key === offlineAccountKey || event.key === null)
      && offlineAccount() !== session.account) location.reload();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTimeout(timer);
      timer = undefined;
      void leave();
    } else {
      lastInputAt = Date.now();
      leaveFlushRequested = false;
      if (phase === "signed-in") {
        // Give the other device's background upload a chance to arrive before fetching.
        foregroundPullAt = Math.max(lastInputAt + timing.foregroundDelay, lastPullAt + timing.foregroundMinGap);
      }
      reschedule();
      scheduleSessionRecovery();
    }
  });
  window.addEventListener("pageshow", () => scheduleSessionRecovery());
  window.addEventListener("pagehide", () => void leave(true));
  for (const type of ["pointerdown", "keydown", "touchstart", "wheel", "scroll"]) {
    window.addEventListener(type, markActive, { passive: true });
  }
  window.AI200Sync = { ready: initialize(), get accountBacked() { return phase === "signed-in" || phase === "device"; },
    get signedIn() { return phase === "signed-in"; },
    get cloud() { return supported; }, get state() { return syncState(); }, open,
    onLeaveCapture(capture) { captureOnLeave = capture; } };
}());
