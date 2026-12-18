const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { emptyState, decodeState, deduplicateState, setBookmark, withPosition, removePosition, readingHref, SavedDataError } = require(
  path.join(__dirname, "..", "assets", "study-library.js"),
);
const pages = [
  { path: "02-study-guide.html", kind: "reading" },
  { path: "03-lab-workbook.html", kind: "reading" },
  { path: "04-practice-exam-a.html", kind: "exam" },
];
const bookmark = { page: pages[0].path, section: "p9-async", label: "Async and concurrency", createdAt: 1000 };
const position = { section: "p9-async", label: bookmark.label, fraction: 0.42, atTop: false, updatedAt: 2000 };

test("bookmarks are idempotent and can be removed without losing reading positions", () => {
  const original = withPosition(emptyState(), bookmark.page, position);
  const saved = setBookmark(original, bookmark, true);
  const again = setBookmark(saved, { ...bookmark, createdAt: 3000 }, true);
  assert.deepEqual(again.bookmarks, [bookmark]);
  assert.deepEqual(original.bookmarks, []);
  const removed = setBookmark(again, bookmark, false);
  assert.deepEqual(removed.bookmarks, []);
  assert.deepEqual(removed.positions, original.positions);
  assert.equal(removed.lastPage, bookmark.page);
});

test("reading history keeps independent document positions and the latest page", () => {
  const first = withPosition(emptyState(), pages[0].path, position);
  const next = withPosition(first, pages[1].path, { ...position, atTop: true, fraction: 0 });
  assert.equal(next.positions[pages[0].path].fraction, 0.42);
  assert.equal(next.positions[pages[1].path].atTop, true);
  assert.equal(next.lastPage, pages[1].path);
  assert.deepEqual(Object.keys(first.positions), [pages[0].path]);
});

test("valid saved data round-trips, while absent storage starts empty", () => {
  const state = setBookmark(withPosition(emptyState(), bookmark.page, position), bookmark, true);
  assert.deepEqual(decodeState(JSON.stringify(state), pages), state);
  assert.deepEqual(decodeState(null, pages), emptyState());
});

test("retired page records remain removable without discarding other saved data", () => {
  const retired = "01-topic-based-plan.html";
  const retained = setBookmark(withPosition(emptyState(), bookmark.page, position), bookmark, true);
  const state = setBookmark(withPosition(retained, retired, position), { ...bookmark, page: retired }, true);
  const decoded = decodeState(JSON.stringify(state), pages, { [retired]: "Topic-based plan" });
  assert.deepEqual(decoded, state);
  const removed = setBookmark(removePosition(decoded, retired), { ...bookmark, page: retired }, false);
  assert.deepEqual(removed, retained);
  assert.throws(() => decodeState(JSON.stringify(state), pages), SavedDataError);
});

test("removing reading history preserves bookmarks and picks the newest remaining position", () => {
  const first = withPosition(emptyState(), pages[0].path, position);
  const both = setBookmark(withPosition(first, pages[1].path, { ...position, updatedAt: 3000 }), bookmark, true);
  const third = withPosition(both, "01-topic-based-plan.html", { ...position, updatedAt: 4000 });
  assert.equal(removePosition(third, "01-topic-based-plan.html").lastPage, pages[1].path);
  const olderRemoved = removePosition(both, pages[0].path);
  assert.equal(olderRemoved.lastPage, pages[1].path);
  const latestRemoved = removePosition(both, pages[1].path);
  assert.equal(latestRemoved.lastPage, pages[0].path);
  assert.deepEqual(latestRemoved.bookmarks, [bookmark]);
  assert.deepEqual(decodeState(JSON.stringify(latestRemoved), pages), latestRemoved);
  const empty = removePosition(latestRemoved, pages[0].path);
  assert.equal(empty.lastPage, null);
  assert.deepEqual(empty.positions, {});
  assert.deepEqual(empty.bookmarks, [bookmark]);
  assert.deepEqual(removePosition(empty, pages[1].path), empty);
  assert.equal(Object.keys(both.positions).length, 2);
});

test("merges existing guide aliases without merging different sections or unrelated documents", () => {
  const full = "02-study-guide-full.html";
  const lesson = "guide-python-async.html";
  const sections = { [bookmark.section]: lesson, introduction: pages[0].path };
  const state = {
    schema: 1,
    bookmarks: [bookmark, { ...bookmark }, { ...bookmark, page: full, createdAt: 2000 },
      { ...bookmark, page: lesson, createdAt: 3000 }, { ...bookmark, page: pages[1].path },
      { ...bookmark, page: lesson, section: "another-section" }],
    positions: {
      [pages[0].path]: { ...position, section: "introduction", updatedAt: 1000 },
      [full]: { ...position, section: "ai-200-study-guide", updatedAt: 3000 },
      [lesson]: position,
      [pages[1].path]: position,
    },
    lastPage: pages[0].path,
  };
  const original = JSON.stringify(state);
  const normalized = deduplicateState(decodeState(original, [...pages,
    { path: full, kind: "reading" }, { path: lesson, kind: "reading" }]), sections);
  assert.equal(normalized.bookmarks.length, 3);
  assert.deepEqual(normalized.bookmarks[0], bookmark);
  assert.equal(Object.keys(normalized.positions).length, 3);
  assert.equal(normalized.lastPage, full);
  assert.deepEqual(normalized.positions[full], state.positions[full]);
  assert.equal(deduplicateState(normalized, sections), normalized);
  assert.equal(JSON.stringify(state), original);
  const tied = deduplicateState({ ...state, positions: {
    ...state.positions, [pages[0].path]: { ...position, section: "introduction", updatedAt: 3000 },
  } }, sections);
  assert.equal(tied.lastPage, pages[0].path);
});

test("revisiting or bookmarking guide aliases cannot add duplicates and stale alias removal removes the current item", () => {
  const old = pages[0].path;
  const full = "02-study-guide-full.html";
  const lesson = "guide-python-async.html";
  const sections = { [position.section]: lesson };
  let state = withPosition(emptyState(), pages[1].path, position, sections);
  state = withPosition(state, old, position, sections);
  state = withPosition(state, full, { ...position, updatedAt: 3000 }, sections);
  state = withPosition(state, lesson, { ...position, fraction: .7, updatedAt: 4000 }, sections);
  assert.deepEqual(Object.keys(state.positions).sort(), [pages[1].path, lesson].sort());
  assert.equal(state.positions[lesson].fraction, .7);
  for (const page of [old, full, lesson, old]) state = setBookmark(state, { ...bookmark, page }, true, sections);
  assert.deepEqual(state.bookmarks, [bookmark]);
  assert.deepEqual(setBookmark(state, { ...bookmark, page: lesson }, false, sections).bookmarks, []);
  const removed = removePosition(state, full, sections, position.section);
  assert.deepEqual(Object.keys(removed.positions), [pages[1].path]);
  assert.equal(removed.lastPage, pages[1].path);
  assert.deepEqual(removed.bookmarks, [bookmark]);
});

test("rejects malformed, incompatible or unsafe saved records instead of discarding them silently", () => {
  const valid = setBookmark(withPosition(emptyState(), bookmark.page, position), bookmark, true);
  const invalid = [
    "null", "{", "[]",
    JSON.stringify({ ...valid, schema: 99 }),
    JSON.stringify({ ...valid, bookmarks: [{ ...bookmark, page: "https://example.com" }] }),
    JSON.stringify({ ...valid, bookmarks: [{ ...bookmark, page: "../private.html" }] }),
    JSON.stringify({ ...valid, bookmarks: [{ ...bookmark, section: '<img onerror="bad">' }] }),
    JSON.stringify({ ...valid, positions: { [bookmark.page]: { ...position, fraction: 1.1 } } }),
    JSON.stringify({ ...valid, positions: { [bookmark.page]: { ...position, fraction: -0.1 } } }),
    JSON.stringify({ ...valid, positions: { [bookmark.page]: { ...position, atTop: "yes" } } }),
    JSON.stringify({ ...valid, positions: { [pages[2].path]: position } }),
    JSON.stringify({ ...valid, lastPage: pages[1].path }),
  ];
  for (const raw of invalid) assert.throws(() => decodeState(raw, pages), SavedDataError, raw);
});

test("bookmark links target a section, while resume links restore its saved fractional position", () => {
  assert.equal(readingHref(bookmark), "02-study-guide.html#p9-async");
  assert.equal(readingHref(bookmark, true), "02-study-guide.html?resume=1#p9-async");
});
test("legacy workbook links resolve to their lab and keep other labs independent", () => {
  const page = "03-lab-workbook.html";
  const section = "w11-a-continuous-worker-with-a-shared-transactional-ledger";
  const lab = "lab-l4-container-apps-revisions-and-event-driven-scaling.html";
  const sections = { [`${page}#${section}`]: lab };
  const position = { section, label: "Worker implementation", fraction: .23, atTop: false, updatedAt: 1 };
  const legacy = withPosition(emptyState(), page, position, sections);
  assert.equal(readingHref({ page, section }, true, sections), `${lab}?resume=1#${section}`);
  assert.equal(readingHref({ page, section: "before-any-azure-lab" }, false, sections),
    `${page}#before-any-azure-lab`);
  const other = "lab-l0-build-the-developer-foundation.html";
  const saved = withPosition(legacy, other, { ...position, section: "l0-verify", updatedAt: 2 }, sections);
  assert.deepEqual(Object.keys(removePosition(saved, lab, sections, section).positions), [other]);
});
