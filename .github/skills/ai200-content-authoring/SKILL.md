---
name: ai200-content-authoring
description: Author or revise AI-200 lessons, supplementary explanations, labs, worked examples, generated diagrams, and Microsoft Learn source selections. Use for teaching-content changes, not assessment runtime or reading UI changes.
---

# AI-200 content authoring

Read root `AGENTS.md` for shared safety, dependencies, generation, and delivery
rules. Follow this workflow only for the teaching surfaces affected by the task.

## 1. Find the authoring surface

- Extra explanation, diagrams, and practice: `assets\lesson-notes.md`.
- Main guide structure and full reference: `02-study-guide.md`.
- Labs and collapsed implementation companions: `03-lab-workbook.md`.
- Generated diagram definitions: `scripts\study_visuals.py`.
- Official selections: `assets\source-lessons\*.json`. Inspect each manifest's
  `path` for pinned content under `assets\official-learn` or `assets\learn-python`.
- `02-study-guide.html` is the dashboard; `02-study-guide-full.html` is the full
  reference. Individual lessons use `guide-*.html` routes.

A supplementary edit must not silently change the reference guide, lab workbook,
or pinned official teaching. Read the actual official material displayed above
the supplement before deciding what explanation is missing.

## 2. Teach the missing step, not the same definition again

Prefer a worked example, controlled failure, decision tradeoff, or applied
checkpoint. Explain unfamiliar terms in plain language. Ask learners to apply
the concept to a new situation rather than repeat the preceding paragraph.
Keep worked reasoning in closed disclosures where the existing pattern does so.
Compare proposed diagrams and examples with those already present.

Preserve official instruction and its attribution. Put necessary clarification
outside the official section; do not restore generic editorial introductions.
Distinguish a historical source example from a current runnable recommendation.
Do not present invented command output as a cloud execution result.

## 3. Preserve lesson identities

`supplementary_plan()` in `scripts\build_study_html.py` checks that the notes and
main guide agree on lesson identity, groups, and sections. `split_guide()` in
`scripts\guide_lessons.py` derives routes from headings.

Preserve matching titles, heading hierarchy, anchors, and legacy-link handling.
For explicitly requested structural changes, update affected mappings, links,
and tests together instead of weakening identity checks. Keep official content
first and the supplementary disclosure initially closed.

## 4. Keep executable examples and diagrams maintainable

- Put runnable examples in the relevant Markdown source. Preserve the extraction
  marker syntax used by the example tests, such as
  `` **Complete file: `main.py`** ``, and the fenced language label.
- Include prerequisites, synthetic inputs, expected observations, a controlled
  failure, verification, and dependency-aware cleanup where relevant.
- Keep required lab implementations in their lab's collapsed section, and
  retain adjacent Bash/PowerShell alternatives.
- Never provision Azure resources merely to validate the text. Local example
  tests are not evidence that a cloud deployment works.
- Define diagrams in `FLOWS`, `CONCEPT_VISUALS`, or `SPECIAL_VISUALS` as applicable.
  Use `notes-` names for supplement-only diagrams; preserve shared assets.
- Reference generated SVGs from Markdown with useful alternative text. Retain
  accessible titles/descriptions and correct viewBox dimensions.
- Every generated diagram must be referenced and match its registered output.
  Remove obsolete definitions and assets together; do not hand-edit SVG output.

## 5. Treat official-source updates as provenance changes

Only refresh pinned content when requested. There is no checked-in automatic
source-refresh command. Verify upstream provenance and license before importing;
update the snapshot and applicable provenance/inventory records together.
Keep URLs, revision, license path, fragment, title, and SHA-256 accurate, updating
all selections referencing a changed file's hash.

Retain source scope metadata, attribution, images, code, and downloads. Validate
curated highlights against actual source prose rather than rewriting the source
to fit. Never bypass checksum, fragment, unsafe-path, or duplicate-ID validation.

## 6. Render and verify the affected surface

Use the render/HTML-check commands in `AGENTS.md`, then select focused tests:

| Change | Python unittest discovery pattern under `tests` |
| --- | --- |
| Lesson identity, composition, links, or disclosures | `test_guide_lessons.py` |
| Generated diagrams | `test_visual_content.py` |
| Supplementary Python examples | `test_foundation_examples.py` |
| Lab implementation examples | `test_curriculum_examples.py` |
| Official selection/composition | `test_source_lessons.py` |
| Pinned reading archive and related assets | `test_official_reading.py` |

For example:

```powershell
python -B -m unittest discover -s tests -p "test_guide_lessons.py"
```

Add focused regressions for changed behavior. Inspect the regenerated lesson or
lab and diff for duplicate prose, broken links, source/attribution changes, and
unrelated output churn. For visual or interaction changes, also use
`ai200-ui-validation`. Report unverified cloud behavior explicitly.
