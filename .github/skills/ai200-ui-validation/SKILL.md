---
name: ai200-ui-validation
description: Implement and validate AI-200 reading UI, navigation, responsive layouts, themes, enlarged text, Contents, bookmarks, completion, personal highlights, and browser persistence.
---

# AI-200 UI validation

Read root `AGENTS.md` for shared generation, dependencies, safety, and delivery
rules. Inspect the affected runtime and existing tests before choosing checks.

## 1. Find shared sources

| Area | Source |
| --- | --- |
| Shared layout, palette, and assessment styles | `assets\study-pack.css` |
| Personal-highlight presentation | `assets\study-annotations.css` |
| Header/template generation | `scripts\build_study_html.py` |
| Lesson controls and structure | `scripts\guide_lessons.py` |
| Annotation markup | `scripts\study_annotations.py` |
| Reading, Contents, bookmarks, and resume | `assets\study-library.js` |
| Completion and continuation | `assets\guide-learning.js` |
| Personal highlights | `assets\study-annotations.js` |
| Theme and text preferences | `assets\theme.js`, `assets\text-size.js` |

Edit these sources, not generated HTML. Use the content or assessment skill
when the task also changes teaching or questions.

## 2. Protect existing study data

- Reading: `ai200.reading.v1`; completion: `ai200.learning.v1`.
- Per-lesson highlights: `ai200.annotations.v1:<lesson-id>`.
- Preferences: `ai200.theme.v1` and `ai200.text-size.v1`.
- Exam attempts: separate `ai200.practice.v1:<bank-id>` keys.
- Reading, completion, and annotations currently use JSON `schema: 1`.

Preserve published lesson IDs, anchors, legacy mappings, and original ACR
highlights. Keep unmatched saved quotes available rather than guessing a new
location. Retired-page Saved entries stay visible, non-clickable, and removable.

Use isolated synthetic storage, never real learner records. Cover denied
reads/writes, corrupt/incompatible data, reload, and independence between saved
features. Preserve damaged records until explicit, narrowly scoped recovery.
Do not clear browser storage or upload saved data to prepare a test.

## 3. Check behavior, not just appearance

- Exercise light, dark, and system-following themes with readable contrast.
- Check phone, tablet, and desktop widths, including narrow 320px layouts.
- Check default and maximum supported text sizing for clipped controls and page
  overflow.
  Deliberately scrollable code/table regions are not whole-page overflow.
- Check keyboard access, visible focus, dialog close/return focus, and
  touch-friendly controls.
- Contents follows scrolling and disclosure visibility. Bookmark navigation
  reveals target disclosures; explicit anchors take precedence over resume.
- Check Saved add/remove, independent history removal, and old-guide aliases.
- Completion is explicit and reversible. Finished cards have green checked
  `Complete` badges; unfinished cards have none. Storage errors stay visible.
- Official teaching remains first, above the initially closed supplement.
- Highlights stay visible. The action opens per-lesson review, retains its count,
  and keeps usage help in the modal rather than the study material.
- Save within a paragraph, list item, or table cell; spanning blocks needs
  feedback. Check count, review, removal/recovery, reload, and lesson isolation.
- Preserve native touch selection through pointer/touch completion and the save
  tap. Synthetic event checks do not prove physical iPad Safari behavior.

## 4. Run focused tests and regenerate

```powershell
node --test .\tests\study-library.test.cjs .\tests\guide-learning.test.cjs
python -B -m unittest discover -s tests -p "test_guide_lessons.py"
```

Select only affected suites: library for reading, learning for completion and
annotation models, guide tests for generated structure. Use `AGENTS.md` for
rendering and HTML validation after source changes.

## 5. Exercise the browser runner

Reuse a suitable local server or start a loopback-only one from the repo root:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Verify readiness, open `http://127.0.0.1:8765/02-study-guide.html`, and load the
runner using browser evaluation or the page's developer console:

```javascript
await new Promise((resolve, reject) => {
  const script = document.createElement("script");
  script.src = "tests/browser-experience-checks.js";
  script.onload = resolve;
  script.onerror = reject;
  document.head.append(script);
});
await window.runAI200ExperienceChecks({ headersOnly: true });
```

Use one focused option: `headersOnly`, `topicMenuOnly`, `readingDockOnly`,
`annotationsOnly`, or `completionOnly`.
Use `await window.runAI200ExperienceChecks()` for broad/shared-runtime changes.
The runner uses iframe fixtures with Map-backed storage overrides; preserve
that isolation and its final real-saved-data preservation assertions.

Run one suite at a time; do not regenerate files during it. A tool timeout is
not proof that the page's asynchronous check stopped; inspect its existing
result before rerunning. Stop servers started solely for validation.
Report exercised options, results, and browser/device limitations accurately.
