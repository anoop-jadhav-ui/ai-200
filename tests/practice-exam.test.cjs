const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { grade, validAttempt, parseOptionParagraph } = require(
  path.join(__dirname, "..", "assets", "practice-exam.js"),
);

const questions = [
  { id: "1", required: 1, correct: ["B"], objectives: ["C1", "S1"],
    options: ["A", "B", "C", "D"].map((id) => ({ id })) },
  { id: "2", required: 2, correct: ["A", "D"], objectives: ["D1", "I1"],
    options: ["A", "B", "C", "D", "E"].map((id) => ({ id })) },
];
const bank = { version: "fixture-v1", questions };

function active(overrides = {}) {
  return {
    schema: 1, bankVersion: bank.version, attemptId: "test-attempt",
    status: "active", startedAt: 1000, submittedAt: null, index: 0,
    answers: {}, flagged: [], ...overrides,
  };
}

test("scores correct, incorrect and unanswered single selections", () => {
  assert.equal(grade(questions, { 1: ["B"] }).correct, 1);
  assert.equal(grade(questions, { 1: ["A"] }).correct, 0);
  const blank = grade(questions, {});
  assert.equal(blank.correct, 0);
  assert.deepEqual(blank.items.map((item) => item.status), ["unanswered", "unanswered"]);
});

test("multi-select requires the exact set, regardless of order", () => {
  assert.equal(grade(questions, { 2: ["D", "A"] }).correct, 1);
  for (const selected of [["A"], ["A", "B"], ["A", "D", "E"], ["A", "A"]]) {
    assert.equal(grade(questions, { 2: selected }).correct, 0);
  }
  assert.equal(grade(questions, { 2: ["A"] }).items[1].status, "incomplete");
});

test("uses all questions as denominator and first objective for domain totals", () => {
  const result = grade(questions, { 1: ["B"] });
  assert.equal(result.percentage, 50);
  assert.deepEqual(result.domains, {
    C: { correct: 1, total: 1 },
    D: { correct: 0, total: 1 },
  });
  assert.equal(Object.values(result.domains).reduce((sum, domain) => sum + domain.total, 0), 2);
});

test("grading does not mutate selections or expose their arrays by reference", () => {
  const selected = Object.freeze(["B"]);
  const answers = Object.freeze({ 1: selected });
  const result = grade(questions, answers);
  result.items[0].selected.push("A");
  assert.deepEqual(answers[1], ["B"]);
  assert.equal(result.correct, 1);
});

test("restores active, incomplete, flagged and submitted attempts", () => {
  assert.equal(validAttempt(active({ answers: { 2: ["A"] }, flagged: ["2"] }), bank), true);
  assert.equal(validAttempt(active({
    status: "submitted", submittedAt: 2000, answers: { 1: ["B"], 2: ["D", "A"] },
  }), bank), true);
});

test("rejects incompatible, corrupt or inconsistent saved state", () => {
  const invalid = [
    null, [], {}, active({ schema: 0 }), active({ bankVersion: "older-bank" }),
    active({ attemptId: "" }), active({ status: "complete" }),
    active({ index: -1 }), active({ index: 2 }), active({ index: 0.5 }),
    active({ startedAt: NaN }), active({ startedAt: -1 }),
    active({ answers: null }), active({ answers: [] }),
    active({ answers: { unknown: ["A"] } }),
    active({ answers: { 1: "A" } }), active({ answers: { 1: ["A", "B"] } }),
    active({ answers: { 2: ["A", "A"] } }), active({ answers: { 2: ["F"] } }),
    active({ flagged: ["1", "1"] }), active({ flagged: ["unknown"] }),
    active({ submittedAt: 2000 }), active({ status: "submitted" }),
    active({ status: "submitted", submittedAt: 999 }),
  ];
  invalid.forEach((value) => assert.equal(Boolean(validAttempt(value, bank)), false));
});

test("extracts rich option markup without losing inline code or encoded text", () => {
  assert.deepEqual(parseOptionParagraph(
    'A. Use <code>0.0.0.0</code><br>\nB. Compare A &amp; B<br />C. Other<br>D. Last',
  ), [
    { id: "A", html: "Use <code>0.0.0.0</code>" },
    { id: "B", html: "Compare A &amp; B" },
    { id: "C", html: "Other" },
    { id: "D", html: "Last" },
  ]);
  assert.equal(parseOptionParagraph("A question stem without answer labels."), null);
  assert.throws(() => parseOptionParagraph("A. Choice<br>Unlabelled fragment"), /mixes choices/);
});
