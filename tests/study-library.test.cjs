const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { emptyState, decodeState, setBookmark, withPosition, readingHref, SavedDataError } = require(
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

test("rejects malformed, incompatible, duplicated or unsafe saved records instead of discarding them silently", () => {
  const valid = setBookmark(withPosition(emptyState(), bookmark.page, position), bookmark, true);
  const invalid = [
    "null", "{", "[]",
    JSON.stringify({ ...valid, schema: 99 }),
    JSON.stringify({ ...valid, bookmarks: [bookmark, bookmark] }),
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
