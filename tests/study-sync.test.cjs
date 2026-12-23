const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { timing, positionOnly, saveDue, flushable, nextDue, backoffDelay, mergeRemote, nextWork, initials } = require(
  path.join(__dirname, "..", "assets", "study-sync.js"),
);

const reading = (bookmarks, positions) => JSON.stringify({ schema: 1, bookmarks, positions, lastPage: null });
const bookmark = { page: "a.html", section: "s", label: "S", createdAt: 1 };
const where = (fraction) => ({ section: "s", label: "S", fraction, atTop: false, updatedAt: 5 });

test("only reading-position changes are treated as low-urgency uploads", () => {
  const before = reading([bookmark], { "a.html": where(0.1) });
  assert.equal(positionOnly(before, reading([bookmark], { "a.html": where(0.6) })), true);
  assert.equal(positionOnly(before, reading([bookmark], { "a.html": where(0.1), "b.html": where(0.2) })), true);
  assert.equal(positionOnly(before, reading([], { "a.html": where(0.1) })), false);
  assert.equal(positionOnly(before, reading([bookmark], {})), false);
  assert.equal(positionOnly(before, "not json"), false);
  assert.equal(positionOnly(before, JSON.stringify({ bookmarks: "x" })), false);
});

test("uploads are coalesced after two seconds and reading positions at most once a minute", () => {
  assert.equal(saveDue(false, 1000000, 999000), 1002000);
  assert.equal(saveDue(true, 1000000, 0), 1002000);
  assert.equal(saveDue(true, 1000000, 990000), 990000 + timing.positionInterval);
});

test("a flush sends only records that are due, so a lazy position never rides along with another upload", () => {
  const now = 1000000;
  const data = {
    "ai200.learning.v1": { raw: "l", pending: { id: "1", baseEtag: null, dueAt: now - 1 } },
    "ai200.reading.v1": { raw: "r", pending: { id: "2", baseEtag: null, dueAt: now + timing.positionInterval } },
  };
  assert.equal(flushable(data, now)[0], "ai200.learning.v1");
  delete data["ai200.learning.v1"];
  assert.equal(flushable(data, now), undefined);
  assert.equal(nextDue(data), now + timing.positionInterval);
  assert.equal(flushable(data, now + timing.positionInterval)[0], "ai200.reading.v1");
  assert.equal(flushable(data, now, true)[0], "ai200.reading.v1", "leaving the page or importing sends everything");
});

test("pending records without a due time are immediate and conflicts are never flushed", () => {
  const data = {
    "ai200.reading.v1": { raw: "r", pending: { id: "1", baseEtag: "e" }, conflict: { raw: "x", etag: "f" } },
    "ai200.learning.v1": { raw: "l", pending: { id: "2", baseEtag: null } },
    "ai200.annotations.v1:a": { raw: "a", etag: "g" },
  };
  assert.equal(flushable(data, 5)[0], "ai200.learning.v1");
  assert.equal(nextDue(data), 0);
  assert.equal(nextDue({ "ai200.annotations.v1:a": { raw: "a", etag: "g" } }), null);
  assert.equal(nextDue({ "ai200.reading.v1": data["ai200.reading.v1"] }), null);
});

test("an engaged reader pulls at most every two minutes and stops after fifteen idle minutes", () => {
  const state = { fullyLoaded: true, flushAt: null, forcePull: false, lastPullAt: 0, lastInputAt: 0, retryAt: 0 };
  const pulls = [];
  let now = 0;
  for (let step = 0; step < 100; step += 1) {
    const work = nextWork(state, now);
    if (work.at === null) break;
    assert.equal(work.pull, true);
    assert.equal(work.flush, false);
    now = work.at;
    pulls.push(now);
    state.lastPullAt = now;
  }
  assert.equal(pulls.length, 7);
  assert.ok(pulls.every((time, index) => index === 0 || time - pulls[index - 1] >= timing.pullInterval));
  assert.ok(pulls.at(-1) <= timing.activeWindow);
  assert.equal(nextWork({ ...state, lastInputAt: 0 }, timing.activeWindow + 1).at, null);
});

test("a cold cache pulls immediately and backoff delays pulls and uploads equally", () => {
  const state = { fullyLoaded: false, flushAt: 1000, forcePull: false, lastPullAt: 0, lastInputAt: 0, retryAt: 0 };
  assert.deepEqual(nextWork(state, 50), { at: 0, pull: true, flush: false });
  assert.deepEqual(nextWork({ ...state, retryAt: 30000 }, 50), { at: 30000, pull: true, flush: true });
  assert.deepEqual(nextWork({ ...state, fullyLoaded: true, lastPullAt: 40, lastInputAt: 40 }, 50),
    { at: 1000, pull: false, flush: true });
  assert.deepEqual(nextWork({ ...state, fullyLoaded: true, flushAt: null, lastInputAt: 0 }, timing.activeWindow + 5),
    { at: null, pull: false, flush: false });
});

test("a foreground pull can run before the periodic check without releasing a throttled upload", () => {
  const state = { fullyLoaded: true, lastPullAt: 1000, lastInputAt: 11000, foregroundPullAt: 13000,
    flushAt: 61000, retryAt: 0 };
  assert.deepEqual(nextWork(state, 11000), { at: 13000, pull: true, flush: false });
  assert.deepEqual(nextWork({ ...state, foregroundPullAt: null, lastPullAt: 13000 }, 13000),
    { at: 61000, pull: false, flush: true });
});

test("retry delays back off, are capped, stay jittered and honor Retry-After", () => {
  const middle = () => 0.5;
  assert.equal(backoffDelay(1, NaN, middle), timing.backoffStart);
  assert.equal(backoffDelay(2, NaN, middle), timing.backoffStart * 2);
  assert.equal(backoffDelay(20, NaN, middle), timing.backoffMax);
  assert.equal(backoffDelay(1, NaN, () => 0), timing.backoffStart * 0.75);
  assert.equal(backoffDelay(1, NaN, () => 1), timing.backoffStart * 1.25);
  assert.equal(backoffDelay(1, 60, middle), 60000);
  assert.equal(backoffDelay(1, 999999, middle), 3600000);
});

test("remote records never replace pending work or newer local versions and conflicts keep both", () => {
  const remote = (extra = {}) => ({ key: "ai200.learning.v1", raw: "remote", etag: '"2"', updatedAt: 20, operationId: "x", ...extra });
  const state = (entry) => ({ data: entry ? { "ai200.learning.v1": entry } : {} });

  let current = state();
  mergeRemote(current, remote());
  assert.deepEqual(current.data["ai200.learning.v1"], { raw: "remote", etag: '"2"', updatedAt: 20 });

  current = state({ raw: "local", etag: '"3"', updatedAt: 30 });
  mergeRemote(current, remote());
  assert.equal(current.data["ai200.learning.v1"].raw, "local");

  current = state({ raw: "same", etag: '"2"' });
  mergeRemote(current, remote());
  assert.equal(current.data["ai200.learning.v1"].raw, "same");

  current = state({ raw: "mine", etag: '"1"', pending: { id: "op", baseEtag: '"1"' } });
  mergeRemote(current, remote());
  assert.equal(current.data["ai200.learning.v1"].raw, "mine");
  assert.equal(current.data["ai200.learning.v1"].conflict.raw, "remote");

  current = state({ raw: "mine", etag: '"1"', pending: { id: "op", baseEtag: '"1"' } });
  mergeRemote(current, remote({ raw: "mine", operationId: "op" }));
  assert.deepEqual(current.data["ai200.learning.v1"], { raw: "mine", etag: '"2"', updatedAt: 20 });

  current = state({ raw: "mine", etag: '"2"', pending: { id: "op", baseEtag: '"2"' } });
  mergeRemote(current, remote());
  assert.equal(current.data["ai200.learning.v1"].conflict, undefined);

  assert.throws(() => mergeRemote(state(), remote({ key: "other" })), /Unknown cloud record/);
});

test("completion rebases only changed lessons, including an intentional undo", () => {
  const key = "ai200.learning.v1";
  const raw = (completed) => JSON.stringify({ schema: 1, completed, lastLesson: null, highlights: true });
  const state = { data: { [key]: { raw: raw(["desktop"]), etag: "old",
    pending: { id: "queued", baseEtag: "old", baseRaw: raw(["undo", "remote-undo"]), dueAt: 42 } } } };
  const remote = { key, raw: raw(["undo", "phone"]), etag: "new" };
  mergeRemote(state, remote, () => "rebased");
  assert.deepEqual(JSON.parse(state.data[key].raw).completed, ["phone", "desktop"]);
  assert.deepEqual(state.data[key].pending, { id: "rebased", baseEtag: "new", baseRaw: remote.raw, dueAt: 42 });
  mergeRemote(state, { ...remote, raw: raw(["phone", "desktop"]), etag: "next" });
  assert.equal(state.data[key].pending, undefined, "the same changes should not be uploaded again");
});

test("an acknowledged superseded completion is the base for a queued undo", () => {
  const key = "ai200.learning.v1";
  const raw = (completed) => JSON.stringify({ schema: 1, completed, lastLesson: null, highlights: true });
  const sent = { id: "sent", raw: raw(["lesson"]) };
  const state = { data: { [key]: { raw: raw([]), etag: null,
    pending: { id: "undo", baseEtag: null, baseRaw: null, sent } } } };
  mergeRemote(state, { key, raw: sent.raw, etag: "saved", operationId: sent.id }, () => "rebased");
  assert.deepEqual(JSON.parse(state.data[key].raw).completed, []);
  assert.equal(state.data[key].pending.baseEtag, "saved");
});

test("reading chooses the latest timestamp, preserves other pages and won't guess competing bookmark edits", () => {
  const key = "ai200.reading.v1";
  const position = (updatedAt, fraction) => ({ updatedAt, fraction });
  const raw = (positions, lastPage, bookmarks = []) => JSON.stringify({ schema: 1, bookmarks, positions, lastPage });
  const baseRaw = raw({ lesson: position(1, 0.5) }, "lesson");
  const localRaw = raw({ lesson: position(2, 0.9), local: position(2, 0.4) }, "lesson");
  const remoteRaw = raw({ lesson: position(3, 0.1), phone: position(4, 0.4) }, "phone");
  const pending = { id: "queued", baseEtag: "old", dueAt: 500 };
  for (const base of [baseRaw, undefined]) {
    const state = { data: { [key]: { raw: localRaw, etag: "old", pending: { ...pending, baseRaw: base } } } };
    mergeRemote(state, { key, raw: remoteRaw, etag: "new" }, () => "rebased");
    assert.deepEqual(JSON.parse(state.data[key].raw), JSON.parse(
      raw({ lesson: position(3, 0.1), phone: position(4, 0.4), local: position(2, 0.4) }, "phone")));
    assert.equal(state.data[key].pending.dueAt, 500);
  }
  const state = { data: { [key]: { raw: raw({}, null, ["local"]), etag: "old", pending: { ...pending, baseRaw } } } };
  const conflictingRaw = raw({}, null, ["remote"]);
  mergeRemote(state, { key, raw: conflictingRaw, etag: "new" });
  assert.equal(state.data[key].conflict.raw, conflictingRaw);
});

test("avatar initials are text from the display name and fall back when none exist", () => {
  assert.equal(initials("Anoop Jadhav"), "AJ");
  assert.equal(initials("  mary   jane  watson "), "MW");
  assert.equal(initials("Prince"), "P");
  assert.equal(initials("山田 太郎"), "山太");
  assert.equal(initials("Émile Zola"), "ÉZ");
  assert.equal(initials("<img src=x onerror=alert(1)>"), "IO");
  assert.equal(initials("😀 🎉"), "");
  assert.equal(initials(""), "");
  assert.equal(initials(null), "");
});
