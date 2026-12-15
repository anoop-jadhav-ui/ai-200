const test = require("node:test");
const assert = require("node:assert/strict");
const learning = require("../assets/guide-learning.js");
const reading = require("../assets/study-library.js");
const annotations = require("../assets/study-annotations.js");

const lessons = [
  { id: "p1", path: "guide-p1.html", group: "foundation" },
  { id: "p2", path: "guide-p2.html", group: "foundation" },
  { id: "acr", path: "guide-acr.html", group: "containers" },
];

test("personal highlights round-trip without accepting damaged or conflicting anchors", () => {
  const record = { id: "one", block: "source:0", context: "Build then test then push.", start: 0, end: 5, quote: "Build" };
  const state = { schema: 1, highlights: [record] };
  assert.deepEqual(annotations.decodeState(JSON.stringify(state)), state);
  for (const raw of ["{", "null", JSON.stringify({ ...state, schema: 2 }),
    JSON.stringify({ schema: 1, highlights: [record, record] }),
    JSON.stringify({ schema: 1, highlights: [{ ...record, start: -1 }] }),
    JSON.stringify({ schema: 1, highlights: [{ ...record, quote: "Other" }] }),
    JSON.stringify({ schema: 1, highlights: [record, { ...record, id: "two", end: 10, quote: "Build then" }] })]) {
    assert.throws(() => annotations.decodeState(raw), annotations.AnnotationDataError);
  }
});

test("personal selections merge overlaps and bridges but keep different passages separate", () => {
  const context = "Build then test then push.";
  const record = (id, block, start, end) => ({ id, block, context, start, end, quote: context.slice(start, end) });
  let state = annotations.addHighlight(annotations.emptyState(), record("one", "source:0", 0, 5));
  state = annotations.addHighlight(state, record("two", "source:0", 11, 15));
  state = annotations.addHighlight(state, record("bridge", "source:0", 4, 12));
  assert.equal(state.highlights.length, 1);
  assert.equal(state.highlights[0].quote, "Build then test");
  assert.equal(state.highlights[0].id, "one");
  assert.deepEqual(annotations.addHighlight(state, record("duplicate", "source:0", 2, 4)), state);
  assert.equal(annotations.addHighlight(state, record("other", "source:1", 0, 5)).highlights.length, 2);
});

test("changed lesson text cannot silently receive an old personal mark", () => {
  const record = { context: "Build then test.", start: 0, end: 5, quote: "Build" };
  assert.equal(annotations.matchesPassage(record, "Build then test."), true);
  assert.equal(annotations.matchesPassage(record, "Build then deploy."), false);
  assert.notEqual(annotations.storageKey("p1"), learning.KEY);
  assert.notEqual(annotations.storageKey("p1"), reading.KEY);
});

test("completion is explicit, reversible, and independent from visiting a lesson", () => {
  const visited = { ...learning.emptyState(), lastLesson: "p1" };
  assert.deepEqual(visited.completed, []);
  const done = learning.setComplete(visited, "p1", true);
  assert.deepEqual(learning.setComplete(done, "p1", true).completed, ["p1"]);
  assert.deepEqual(learning.setComplete(done, "p1", false).completed, []);
  assert.deepEqual(visited.completed, []);
});

test("continue learning resumes an unfinished visit or finds the next incomplete lesson", () => {
  let state = { ...learning.emptyState(), lastLesson: "p2" };
  assert.equal(learning.continuation(state, lessons).id, "p2");
  state = learning.setComplete(state, "p2", true);
  assert.equal(learning.continuation(state, lessons).id, "acr");
  state = learning.setComplete(state, "acr", true);
  assert.equal(learning.continuation(state, lessons).id, "p1");
  state = learning.setComplete(state, "p1", true);
  assert.equal(learning.continuation(state, lessons).id, "p2");
});

test("saved completion and highlight preference round-trip; invalid saves are not accepted", () => {
  const state = { schema: 1, completed: ["p1"], lastLesson: "p2", highlights: false };
  assert.deepEqual(learning.decodeState(JSON.stringify(state), lessons), state);
  for (const raw of ["{", "null", JSON.stringify({ ...state, schema: 2 }),
    JSON.stringify({ ...state, completed: ["missing"] }),
    JSON.stringify({ ...state, completed: ["p1", "p1"] }),
    JSON.stringify({ ...state, lastLesson: "https://evil.example" }),
    JSON.stringify({ ...state, highlights: "false" })]) {
    assert.throws(() => learning.decodeState(raw, lessons), learning.LearningDataError);
  }
});

test("old guide bookmarks resolve to their lesson and can be removed without duplication", () => {
  const sections = { p1: "guide-p1.html" };
  const old = { page: "02-study-guide.html", section: "p1", label: "Python", createdAt: 1 };
  const current = { ...old, page: "guide-p1.html" };
  const state = reading.setBookmark(reading.emptyState(), old, true);
  assert.equal(reading.readingHref(old, true, sections), "guide-p1.html?resume=1#p1");
  assert.equal(reading.setBookmark(state, current, true, sections).bookmarks.length, 1);
  assert.equal(reading.setBookmark(state, current, false, sections).bookmarks.length, 0);
  assert.equal(state.bookmarks.length, 1);
});

test("saved chapter-introduction positions retain full-reference fractional resume", () => {
  const sections = { foundation: "02-study-guide.html", p1: "guide-p1.html" };
  const old = { page: "02-study-guide.html", section: "foundation" };
  assert.equal(reading.readingHref(old, true, sections), "02-study-guide-full.html?resume=1#foundation");
  assert.equal(reading.readingHref(old, false, sections), "02-study-guide.html#foundation");
});
