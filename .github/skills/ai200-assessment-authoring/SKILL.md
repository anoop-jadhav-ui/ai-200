---
name: ai200-assessment-authoring
description: Author or revise AI-200 practice papers, integrated case questions, answer keys, explanations, objective mappings, remediation links, grading, and saved-attempt compatibility.
---

# AI-200 assessment authoring

Read root `AGENTS.md` for shared generation, dependency, safety, and delivery
rules. Keep instructional practice distinct from claims about the real exam.

## 1. Locate the source and its contracts

- Papers A/B/C: `04-practice-exam-a.md`, `05-practice-exam-b.md`, and
  `09-practice-exam-c.md`.
- Integrated cases: `11-service-and-integration-scenarios.md`.
- Exam Center copy: `12-exam-center.md`.
- Parsing, grading, and saved attempts: `assets\practice-exam.js`.
- Bank registry, metadata, fingerprints, and rendering:
  `scripts\build_study_html.py`.

Inspect neighboring questions, answer-key tables, the current bank registry,
and relevant tests. Do not edit generated questions in HTML. If the task adds
or removes questions, coordinate expected counts in the generator, validator,
and tests rather than weakening count/coverage checks.

## 2. Preserve the Markdown parser contract

- Paper headings use `### Q1`; case questions use `### S1.1`.
- Two-selection headings append ` - Choose TWO`.
- Shared paper context uses headings like `### Shared scenario for Q10-Q15`;
  integrated context uses headings like `## Case 1 - ...`.
- Put shared context before the questions it applies to.
- Supply distinct choices labeled `A.` through `D.` or `E.` using the existing
  option layout. Do not mix unrelated prose into an option paragraph.
- Preserve unchanged question IDs and published anchors.
- Give each question one matching key row: ID, correct choices, objectives,
  explanation, and remediation. Multiple correct choices use `A, D` syntax.
- Use the existing numbered `C`, `D`, `I`, and `S` objective identifiers.

Check claims against applicable official documentation and current objectives.
Use meaningful constraints and plausible distractors, not wording tricks or
answer-length clues. Explain both the correct reasoning and why alternatives
fail. Keep remediation references specific and relevant; never use exam dumps.

## 3. Preserve scoring semantics unless asked to change them

Single-answer items require one answer. Choose TWO items require the exact
correct set, independent of order, with no partial credit. Unanswered questions
remain in the percentage denominator; partially selected items are incomplete.

Domain totals currently use only the first objective's leading domain letter.
Do not silently change aggregation while editing objectives or feedback.
Intentional scoring changes require aligned UI copy and regression tests.

## 4. Protect attempt compatibility

`data-exam-id` comes from the Markdown filename stem. The generator's
`exam_version()` fingerprints parsed question content, shared context, images,
and the first four answer-key cells. Remediation-only or unrelated navigation
changes must not invalidate attempts.

Inspect `LEGACY_EXAM_VERSIONS` and its compatibility tests before editing version
logic. Do not extend the legacy mapping or manually freeze a version to conceal
a substantive question, key, objective, context, or explanation change.

Attempts use `ai200.practice.v1:<bank-id>` and `schema: 1`; `bankVersion` must
match. Preserve compatible active/submitted state, answers, flags, cursor, and
timestamps. Keep corrupt or incompatible records until explicit replacement.
Never delete real learner attempts to make a test pass.

## 5. Verify the affected behavior

Choose relevant checks rather than running everything for a link-only edit:

```powershell
node --test .\tests\practice-exam.test.cjs
python -B -m unittest discover -s tests -p "test_assessment_quality.py"
python -B -m unittest discover -s tests -p "test_guide_lessons.py"
```

Use runtime tests for scoring/storage/parser changes, assessment-quality tests
for questions/distractors, and guide tests for fingerprints/shared context.
Add focused regressions for newly changed behavior.

Render and validate HTML using `AGENTS.md`. Keep question/key content inside
the inert `template[data-exam-source]` until the runtime renders the assessment.
For parser, navigation, attempt, or results UI changes, use
`ai200-ui-validation`; its full browser runner covers the banks and saved-attempt
compatibility. There is no exam-only runner option.

Check resume, submission, locked results, denied/corrupt storage, and explicit
replacement as relevant. Report intentional compatibility breaks and limits;
neither a local score nor passing app tests establishes exam readiness.
