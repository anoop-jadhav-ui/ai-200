const test = require("node:test");
const assert = require("node:assert/strict");
const learning = require("../assets/guide-learning.js");
const reading = require("../assets/study-library.js");

const lessons = [
  { id: "p1", path: "guide-p1.html", group: "foundation" },
  { id: "p2", path: "guide-p2.html", group: "foundation" },
  { id: "acr", path: "guide-acr.html", group: "containers" },
];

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
