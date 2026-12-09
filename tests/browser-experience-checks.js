window.runAI200ExperienceChecks = async function () {
  "use strict";
  const base = new URL("..", document.currentScript?.src || new URL("tests/browser-experience-checks.js", document.baseURI)).href;
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  const files = [
    "04-practice-exam-a.html", "05-practice-exam-b.html",
    "09-practice-exam-c.html", "11-service-and-integration-scenarios.html",
  ];
  const originals = files.map((file) => {
    const key = `ai200.practice.v1:${file.replace(".html", "")}`;
    return [key, localStorage.getItem(key)];
  });
  const readingKey = "ai200.reading.v1";
  originals.push([readingKey, localStorage.getItem(readingKey)]);
  const diagrams = new Set();
  const expectedDiagrams = new Set();
  const reports = [];
  let firstAttempt;

  async function load(file) {
    const response = await fetch(new URL(file, base), { cache: "no-store" });
    assert(response.ok, `Could not load ${file}`);
    const html = await response.text();
    for (const match of html.matchAll(/<img\b[^>]*\bsrc="(assets\/diagrams\/[^"]+)"/g)) {
      expectedDiagrams.add(match[1]);
    }
    return html;
  }

  async function mount(html, { width = 1100, height = 850, seed = null, seeds = [], storage = "ok", clipboard = "ok", noScripts = false, hash = "" } = {}) {
    const frame = document.createElement("iframe");
    frame.dataset.experienceTest = "true";
    frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${width}px;height:${height}px;border:0;`;
    const setup = `<script>
      window.__store = new Map(${JSON.stringify([...(seed ? [seed] : []), ...seeds]).replace(/</g, "\\u003c")});
      window.__errors = [];
      window.addEventListener("error", (event) => window.__errors.push(event.message));
      window.addEventListener("unhandledrejection", (event) => window.__errors.push(String(event.reason)));
      window.__storageMode = ${JSON.stringify(storage)};
      window.__clipboardMode = ${JSON.stringify(clipboard)};
      window.__copied = [];
      Object.defineProperty(window, "localStorage", { value: {
        getItem(key) { if (window.__storageMode === "read-denied") throw new DOMException("Test denied", "SecurityError"); return window.__store.get(key) ?? null; },
        setItem(key, value) { if (window.__storageMode === "write-denied") throw new DOMException("Test quota", "QuotaExceededError"); window.__store.set(key, value); }
      }});
      Object.defineProperty(navigator, "clipboard", { value: ${clipboard === "missing" ? "undefined" : `{
        writeText: async (text) => { if (window.__clipboardMode === "denied") throw new DOMException("Test denied", "NotAllowedError"); window.__copied.push(text); }
      }`} });
      ${hash ? `location.hash = ${JSON.stringify(hash)};` : ""}
    </script>`;
    const source = noScripts ? html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "") : html;
    frame.srcdoc = source.replace("<head>", `<head><base href="${base}">${setup}`);
    const ready = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        frame.remove();
        reject(new Error("Isolated browser check timed out"));
      }, 15000);
      frame.onload = () => { clearTimeout(timeout); resolve(); };
    });
    document.body.append(frame);
    await ready;
    return frame;
  }

  async function checkImages(root) {
    for (const image of root.querySelectorAll(".study-diagram img")) {
      await image.decode();
      assert(image.naturalWidth > 0, `Diagram did not load: ${image.getAttribute("src")}`);
      diagrams.add(image.getAttribute("src"));
      if (image.closest(".diagram-compact")) {
        const viewport = image.closest(".diagram-scroll");
        assert(viewport.scrollWidth <= viewport.clientWidth + 1, "Compact diagram requires sideways scrolling");
      }
    }
  }

  for (const file of files) {
    const html = await load(file);
    const source = new DOMParser().parseFromString(html, "text/html");
    const metadata = source.querySelector("article").dataset;
    const bank = source.querySelector("template[data-exam-source]").content;
    const headings = [...bank.children].filter((node) =>
      node.tagName === "H3" && /^(Q\d+|S\d+\.\d+)(?: - Choose TWO)?$/.test(node.textContent.trim()));
    const keys = new Map([...bank.querySelectorAll("table tr")].map((row) => [...row.cells])
      .filter((cells) => cells.length >= 5 && /^\d+(?:\.\d+)?$/.test(cells[0].textContent.trim())
        && /^[A-E](?:, [A-E])*$/.test(cells[1].textContent.trim()))
      .map((cells) => [cells[0].textContent.trim(), {
        correct: cells[1].textContent.trim().split(", "), domain: cells[2].textContent.trim()[0],
      }]));
    const key = `ai200.practice.v1:${metadata.examId}`;
    const frame = await mount(html);
    let activeSnapshot;
    try {
      const doc = frame.contentDocument;
      const win = frame.contentWindow;
      const root = doc.querySelector("article");
      const click = (action, extra = "") => {
        const control = root.querySelector(`[data-action="${action}"]${extra}`);
        assert(control, `${file}: missing ${action} ${extra}`);
        control.click();
      };
      const hidden = () => assert(!root.querySelector(".exam-reasoning")
        && !root.textContent.includes("Correct answer:"), `${file}: answer revealed before submission`);
      assert(root.dataset.examView === "start", `${file}: did not initialize`);
      assert(root.querySelector('[data-action="new"]').getBoundingClientRect().bottom < 850, "Start button below fold");
      hidden();
      click("new");
      let expected = 0;
      let unfinished = 0;
      const domains = {};
      for (let index = 0; index < headings.length; index += 1) {
        const heading = headings[index];
        const id = heading.textContent.match(/^(?:Q|S)(\d+(?:\.\d+)?)/)[1];
        const answer = keys.get(id);
        const wrong = file.startsWith("05-") && index === 0;
        const incomplete = file.startsWith("05-") && index === 1;
        const blank = file.startsWith("09-") && index === 0;
        assert(root.querySelector(".exam-question").id === heading.id, `${file}: wrong question`);
        hidden();
        if (file.startsWith("05-") && index >= 9 && index <= 14) {
          assert(root.querySelector(".exam-context").textContent.includes("Shared scenario for Q10-Q15"), "Shared context lost");
        }
        if (file.startsWith("11-")) {
          assert(root.querySelector(".exam-context").textContent.includes(`Case ${id.split(".")[0]} - `), "Wrong case context");
          await checkImages(root);
        }
        let expectedCode = 0;
        for (let sibling = heading.nextElementSibling; sibling && !/^(H[123]|HR)$/.test(sibling.tagName); sibling = sibling.nextElementSibling) {
          expectedCode += sibling.tagName === "PRE" ? 1 : sibling.querySelectorAll("pre").length;
        }
        assert(root.querySelectorAll(".exam-stem pre").length === expectedCode, "Question code lost");
        const selected = blank ? [] : incomplete ? [answer.correct[0]]
          : wrong ? [[...root.querySelectorAll("input")].find((input) => !answer.correct.includes(input.value)).value]
            : answer.correct;
        selected.forEach((value) => root.querySelector(`input[value="${value}"]`).click());
        if (answer.correct.length === 2 && !incomplete) {
          assert([...root.querySelectorAll("input:not(:checked)")].every((input) => input.disabled), "Third choice permitted");
        }
        if (index === 0) {
          click("flag");
          if (!blank) {
            click("clear");
            assert(!root.querySelector("input:checked"), "Clear did not work");
            selected.forEach((value) => root.querySelector(`input[value="${value}"]`).click());
          }
          click("next");
          click("previous");
          assert(root.querySelectorAll("input:checked").length === selected.length, "Navigation lost choices");
          activeSnapshot = win.__store.get(key);
        }
        const copy = root.querySelector("[data-copy-code]");
        if (copy) {
          const text = root.querySelector("pre code").textContent;
          copy.click();
          await tick();
          assert(win.__copied.at(-1) === text, "Exam code copy changed source");
        }
        domains[answer.domain] ||= { correct: 0, total: 0 };
        domains[answer.domain].total += 1;
        if (!wrong && !incomplete && !blank) { expected += 1; domains[answer.domain].correct += 1; }
        unfinished += Number(incomplete || blank);
        if (index + 1 < headings.length) click("next");
      }
      click("review");
      hidden();
      click("review-filter", '[data-filter="flagged"]');
      assert(root.querySelectorAll(".exam-question-grid button").length === 1, "Flag filter failed");
      click("review-filter", '[data-filter="unfinished"]');
      assert(root.querySelectorAll(".exam-question-grid button").length === unfinished, "Unfinished filter failed");
      click("review-filter", '[data-filter="all"]');
      assert(root.querySelectorAll(".exam-question-grid button").length === headings.length, "Map omits questions");
      click("confirm");
      hidden();
      click("review");
      hidden();
      click("confirm");
      click("submit");
      assert(root.dataset.examView === "results", "Submission failed");
      const score = `${expected} / ${headings.length}`;
      assert(root.querySelector(".exam-score strong").textContent === score, "Incorrect browser score");
      assert(root.querySelectorAll(".exam-reasoning").length === headings.length, "Not every question has reasoning");
      const ids = [...doc.querySelectorAll("[id]")].map((node) => node.id);
      assert(new Set(ids).size === ids.length, "Repeated scenario context duplicates document IDs");
      assert([...root.querySelectorAll(".exam-result")].every((item) => item.open && !item.hidden), "All explanations not revealed by default");
      assert(!root.querySelector("input"), "Submitted answers remain editable");
      assert(JSON.stringify([...root.querySelectorAll(".exam-domains tbody tr")].map((row) => row.cells[1].textContent).sort())
        === JSON.stringify(Object.values(domains).map((domain) => `${domain.correct} / ${domain.total}`).sort()), "Domain scores disagree");
      click("result-filter", '[data-filter="missed"]');
      assert([...root.querySelectorAll(".exam-result")].filter((item) => !item.hidden).length === headings.length - expected, "Missed-answer filter failed");
      click("result-filter", '[data-filter="flagged"]');
      assert([...root.querySelectorAll(".exam-result")].filter((item) => !item.hidden).length === 1, "Flagged result filter failed");
      click("result-filter", '[data-filter="all"]');
      click("collapse-results");
      assert([...root.querySelectorAll(".exam-result")].every((item) => !item.open), "Collapse all failed");
      click("expand-results");
      assert([...root.querySelectorAll(".exam-result")].every((item) => item.open), "Expand all failed");
      const frozen = win.__store.get(key);
      assert(JSON.parse(frozen).status === "submitted", "Submission not saved");
      const restored = await mount(html, { seed: [key, frozen] });
      try {
        const restoredRoot = restored.contentDocument.querySelector("article");
        assert(restoredRoot.dataset.examView === "results"
          && restoredRoot.querySelector(".exam-score strong").textContent === score
          && !restoredRoot.querySelector("input"), "Reloaded submitted attempt is not locked");
      } finally { restored.remove(); }
      click("new");
      assert(root.dataset.examView === "reset" && win.__store.get(key) === frozen, "Restart lacks confirmation");
      click("cancel-reset");
      assert(root.querySelector(".exam-score strong").textContent === score, "Cancel erased score");
      click("new");
      click("replace");
      assert(!Object.keys(JSON.parse(win.__store.get(key)).answers).length, "Restart did not reset");
      reports.push({ file, questions: headings.length, score, explanations: headings.length, reviewFilters: true, submissionLocked: true });
    } finally { frame.remove(); }

    const saved = JSON.parse(activeSnapshot);
    if (file === files[0]) firstAttempt = saved;
    saved.index = 7;
    const resume = await mount(html, { seed: [key, JSON.stringify(saved)], hash: headings[0].id });
    try {
      const root = resume.contentDocument.querySelector("article");
      root.querySelector('[data-action="resume"]').click();
      assert(root.querySelector(".exam-question").id === headings[7].id, "Resume ignored saved position in favor of a stale hash");
    } finally { resume.remove(); }

    const noJS = await mount(html, { noScripts: true });
    try {
      const doc = noJS.contentDocument;
      assert(!doc.querySelector(".study-article h3") && !doc.querySelector(".study-article table"), "Static questions or keys exposed without JavaScript");
      assert(doc.querySelector(".exam-loading") && doc.querySelector("template[data-exam-source]"), "Missing script-disabled explanation");
    } finally { noJS.remove(); }
  }

  const guide = await load("02-study-guide.html");
  for (const clipboard of ["missing", "denied"]) {
    const frame = await mount(guide, { clipboard });
    try {
      const card = frame.contentDocument.querySelector(".code-block");
      card.querySelector("[data-copy-code]").click();
      await tick();
      assert(card.querySelector('[role="status"]').dataset.state === "manual", "Clipboard failure is silent");
      assert(frame.contentWindow.getSelection().getRangeAt(0).toString() === card.querySelector("pre code").textContent, "Manual copy selects line numbers");
    } finally { frame.remove(); }
  }
  for (const storage of ["read-denied", "write-denied"]) {
    const frame = await mount(await load(files[0]), { storage });
    try {
      const root = frame.contentDocument.querySelector("article");
      root.querySelector('[data-action="new"]').click();
      assert(root.querySelector('[role="alert"]').textContent.includes("cannot save"), "Storage failure is silent");
    } finally { frame.remove(); }
  }
  const firstPaper = await load(files[0]);
  for (const value of ["{", "null", JSON.stringify({ ...firstAttempt, bankVersion: "older-bank" })]) {
    const frame = await mount(firstPaper, { seed: [originals[0][0], value] });
    try {
      const root = frame.contentDocument.querySelector("article");
      assert(root.querySelector('[role="alert"]'), "Invalid save warning missing");
      root.querySelector('[data-action="new"]').click();
      assert(root.dataset.examView === "reset" && frame.contentWindow.__store.get(originals[0][0]) === value, "Invalid saved attempt replaced without confirmation");
      root.querySelector('[data-action="replace"]').click();
      assert(root.dataset.examView === "question" && !root.querySelector('[role="alert"]'), "Replacement did not clear obsolete save warning");
    } finally { frame.remove(); }
  }
  const invalidBank = await mount(firstPaper.replace('data-exam-count="40"', 'data-exam-count="41"'));
  try {
    const doc = invalidBank.contentDocument;
    assert(doc.querySelector('[role="alert"]').textContent.includes("could not start")
      && !doc.querySelector(".study-article h3") && !doc.querySelector(".study-article table"), "Broken bank exposes keys or fails silently");
  } finally { invalidBank.remove(); }
  const viewports = [320, 390, 768, 900, 1024, 1280, 1440];
  const responsiveFiles = [
    "index.html", "01-topic-based-plan.html", "02-study-guide.html", "03-lab-workbook.html",
    "06-revision-and-readiness.html", "07-reference-library.html", "08-worked-implementation-examples.html",
    "10-review-findings.html", "12-exam-center.html", ...files,
  ];
  for (const width of viewports) {
    for (const file of responsiveFiles) {
      const frame = await mount(await load(file), { width });
      try {
        const doc = frame.contentDocument;
        const root = doc.querySelector("article");
        const checkViewport = (state) => assert(doc.documentElement.scrollWidth <= width,
          `${file}: ${state} page overflow at ${width}px`);
        checkViewport("initial");
        if (root.dataset.examView === "start") {
          root.querySelector('[data-action="new"]').click();
          root.querySelector(`[data-index="${file === files[1] ? 37 : 15}"]`).click();
          assert(doc.activeElement.matches("[data-exam-focus]"), "Question focus lost");
          const columns = frame.contentWindow.getComputedStyle(root.querySelector(".exam-workspace")).gridTemplateColumns.split(" ").length;
          assert(columns === (width >= 1100 ? 2 : 1), "Question map did not adapt to viewport");
        }
        await checkImages(root);
        checkViewport("reading or answering");
        if (width < 700) {
          const style = (element) => frame.contentWindow.getComputedStyle(element);
          const bodyStyle = style(doc.body);
          assert(parseFloat(bodyStyle.fontSize) >= 17, "Mobile reading text is too small");
          const leading = parseFloat(bodyStyle.lineHeight) / parseFloat(bodyStyle.fontSize);
          assert(leading >= 1.6 && leading <= 1.75, "Mobile reading line spacing is too cramped or loose");
          for (const [selector, minimum] of [
            [".code-block pre", 14], [".study-diagram figcaption", 14],
            ["table", 15], [".exam-option", 16],
          ]) {
            for (const element of root.querySelectorAll(selector)) {
              assert(parseFloat(style(element).fontSize) >= minimum, `${selector} is too small on mobile`);
            }
          }
          if (root.dataset.examView === "question") {
            assert(root.querySelector(".exam-question").getBoundingClientRect().width >= width - 36,
              "Nested mobile exam padding wastes reading width");
            for (const letter of root.querySelectorAll(".exam-option-letter")) {
              assert(letter.getBoundingClientRect().height <= parseFloat(style(letter).lineHeight) + 1,
                "Mobile answer letter wraps onto multiple lines");
            }
          }
        }
        if (width <= 700 && root.querySelector(".diagram-compact")) {
          const figure = root.querySelector(".diagram-compact");
          figure.scrollIntoView({ behavior: "instant", block: "start" });
          const contents = doc.querySelector(".page-contents").getBoundingClientRect();
          assert(contents.bottom <= figure.getBoundingClientRect().top, "Mobile contents covers the visual explanation");
        }
        assert(doc.querySelector(".header-exams").getBoundingClientRect().right <= width, "Exam entry point is not visible");
        if (width >= 1280) {
          const nav = doc.querySelector(".site-nav");
          assert(nav.scrollWidth <= nav.clientWidth, "Desktop top navigation requires sideways scrolling");
        } else {
          const menu = doc.querySelector(".site-menu-toggle");
          const nav = doc.querySelector(".site-nav");
          assert(menu.checkVisibility() && !nav.checkVisibility(), "Mobile navigation is not collapsed initially");
          assert(menu.getBoundingClientRect().height >= 44, "Menu touch target is too small");
          menu.click();
          assert(menu.getAttribute("aria-expanded") === "true" && nav.checkVisibility(), "Mobile menu did not expand");
          checkViewport("expanded mobile menu");
          doc.dispatchEvent(new frame.contentWindow.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          assert(!nav.checkVisibility() && doc.activeElement === menu, "Escape did not close the menu and restore focus");
        }
        assert(doc.querySelector(".study-library-toggle").getBoundingClientRect().height >= 44, "Saved touch target is too small");
        if (file === "12-exam-center.html") assert(doc.querySelectorAll(".exam-card").length === 4, "Exam Center omits a set");
        if (file === "02-study-guide.html") {
          const lessons = [...root.querySelectorAll("h4")].filter((heading) => /^p\d+-/.test(heading.id));
          assert(lessons.length === 16, "Foundation lessons are missing");
          assert(lessons.every((heading) => doc.querySelector(`.page-contents a[href="#${heading.id}"]`)), "Foundation lessons missing from contents sidebar");
          const solutions = root.querySelector("details");
          assert(!solutions.open && solutions.querySelectorAll("ol > li").length === 10, "Foundation solutions are exposed or incomplete");
          solutions.querySelector("summary").click();
          assert(solutions.querySelector("ol").checkVisibility(), "Foundation solutions cannot be expanded");
          const pane = doc.querySelector(".page-contents");
          const wasOpen = pane.open;
          assert(wasOpen === (width >= 1100), "Contents did not start in its mobile-first layout");
          pane.querySelector("summary").click();
          assert(pane.open !== wasOpen && pane.querySelector("nav").checkVisibility() === !wasOpen, "Contents pane does not toggle");
          if (width < 700) {
            doc.documentElement.style.fontSize = "32px";
            try {
              assert(parseFloat(frame.contentWindow.getComputedStyle(doc.body).fontSize) >= 34,
                "Mobile reading text ignores enlarged browser text settings");
              checkViewport("200% text size");
            } finally { doc.documentElement.style.removeProperty("font-size"); }
          }
        }
        if (root.dataset.examView === "question") {
          for (const [action, state] of [["review", "review"], ["confirm", "confirm"], ["submit", "results"]]) {
            root.querySelector(`[data-action="${action}"]`).click();
            assert(root.dataset.examView === state, `Could not check responsive ${state} screen`);
            checkViewport(state);
          }
          await checkImages(root);
        }
        assert(frame.contentWindow.__errors.length === 0, `${file}: browser errors: ${frame.contentWindow.__errors.join("; ")}`);
      } finally { frame.remove(); }
    }
  }
  async function checkReadingLibrary() {
    const pointHeading = "p12-complete-local-api-and-client";
    const guideName = "02-study-guide.html";
    let readingSnapshot;
    const readingFrame = await mount(guide, { width: 390 });
    try {
      await tick(); await tick();
      const doc = readingFrame.contentDocument;
      const win = readingFrame.contentWindow;
      const target = doc.querySelector('h4[id^="p9-"]');
      const button = target.querySelector(".section-bookmark");
      button.click();
      let saved = JSON.parse(win.__store.get(readingKey));
      assert(saved.bookmarks.length === 1 && saved.bookmarks[0].section === target.id, "Section bookmark was not saved");
      assert(button.getAttribute("aria-pressed") === "true", "Bookmark state is not announced");
      button.click();
      assert(JSON.parse(win.__store.get(readingKey)).bookmarks.length === 0, "Bookmark did not toggle off");
      button.click();
      saved = JSON.parse(win.__store.get(readingKey));
      saved.bookmarks.push({
        page: "03-lab-workbook.html", section: "l0-build-the-developer-foundation",
        label: '<img src=x onerror="bad">', createdAt: Date.now(),
      });
      win.__store.set(readingKey, JSON.stringify(saved));
      win.dispatchEvent(new win.StorageEvent("storage", { key: readingKey }));
      doc.querySelector('h4[id^="p4-"] .section-bookmark').click();
      assert(JSON.parse(win.__store.get(readingKey)).bookmarks.length === 3, "A fresh bookmark overwrote another tab's changes");
      target.scrollIntoView({ behavior: "instant", block: "start" });
      const readingWidth = doc.querySelector("article").getBoundingClientRect().width;
      const readingTop = target.getBoundingClientRect().top;
      doc.querySelector(".study-library-toggle").click();
      const dialog = doc.querySelector(".study-saved-dialog");
      assert(dialog.open && dialog.querySelectorAll(".saved-bookmark-row").length === 3, "Saved dialog omits bookmarks");
      assert(Math.abs(doc.querySelector("article").getBoundingClientRect().width - readingWidth) < 1
        && Math.abs(target.getBoundingClientRect().top - readingTop) < 2, "Opening Saved reflowed the reading page");
      assert(!dialog.querySelector("[data-reading-bookmarks] img")
        && dialog.textContent.includes('<img src=x onerror="bad">'), "Stored bookmark text was interpreted as HTML");
      const removed = [...dialog.querySelectorAll(".saved-bookmark-row")].find((row) => row.querySelector("a").hash === `#${target.id}`);
      removed.querySelector("button").click();
      assert(button.getAttribute("aria-pressed") === "false", "Removing a saved item did not update its section");
      dialog.querySelector('[data-reading-action="close"]').click();
      await tick();
      assert(doc.activeElement === doc.querySelector(".study-library-toggle"), "Closing Saved lost focus");
      const heading = doc.getElementById(pointHeading);
      const next = doc.querySelector('h4[id^="p13-"]');
      const top = heading.getBoundingClientRect().top + win.scrollY;
      const bottom = next.getBoundingClientRect().top + win.scrollY;
      const offset = doc.querySelector(".site-header").offsetHeight + doc.querySelector(".reading-tools").offsetHeight + 24;
      win.scrollTo({ top: top + .42 * (bottom - top) - offset, behavior: "instant" });
      win.dispatchEvent(new win.Event("pagehide"));
      saved = JSON.parse(win.__store.get(readingKey));
      assert(saved.lastPage === guideName && Math.abs(saved.positions[guideName].fraction - .42) < .002,
        "Reading position was not saved at the actual point within the section");
      readingSnapshot = win.__store.get(readingKey);
      next.scrollIntoView({ behavior: "instant", block: "start" });
      doc.querySelector(".bookmark-current").click();
      assert(JSON.parse(win.__store.get(readingKey)).bookmarks.some((entry) => entry.section === next.id),
        "Immediate toolbar save bookmarked a stale section");
      assert(win.__errors.length === 0, win.__errors.join("; "));
    } finally { readingFrame.remove(); }

    const resumedReading = await mount(guide, { width: 390, seed: [readingKey, readingSnapshot] });
    try {
      await tick(); await tick();
      const doc = resumedReading.contentDocument;
      const win = resumedReading.contentWindow;
      const heading = doc.getElementById(pointHeading);
      const next = doc.querySelector('h4[id^="p13-"]');
      const top = heading.getBoundingClientRect().top + win.scrollY;
      const bottom = next.getBoundingClientRect().top + win.scrollY;
      const offset = doc.querySelector(".site-header").offsetHeight + doc.querySelector(".reading-tools").offsetHeight + 24;
      assert(Math.abs(win.scrollY - (top + .42 * (bottom - top) - offset)) < 4, "Reload did not restore the fractional reading position");
      assert(doc.activeElement === heading, "Resumed reading did not focus the restored section");
      assert(doc.querySelector('h4[id^="p4-"] .section-bookmark').getAttribute("aria-pressed") === "true",
        "Reload did not restore a saved bookmark");
    } finally { resumedReading.remove(); }
    const anchoredReading = await mount(guide, { width: 390, seed: [readingKey, readingSnapshot], hash: "p4-json-text-bytes-and-validation" });
    try {
      await tick(); await tick();
      const doc = anchoredReading.contentDocument;
      assert(doc.querySelector('h4[id^="p4-"]').getBoundingClientRect().top < 300,
        "Automatic resume overrode an explicit section link");
    } finally { anchoredReading.remove(); }
    const readingHome = await mount(await load("index.html"), { width: 320, seed: [readingKey, readingSnapshot] });
    try {
      const card = readingHome.contentDocument.querySelector(".continue-reading");
      assert(card.checkVisibility() && card.querySelector("a").getAttribute("href") === `${guideName}?resume=1#${pointHeading}`,
        "Overview does not offer the saved reading position");
    } finally { readingHome.remove(); }
    for (const storage of ["read-denied", "write-denied"]) {
      const frame = await mount(guide, { width: 320, storage });
      try {
        await tick(); await tick();
        const doc = frame.contentDocument;
        const button = doc.querySelector(".section-bookmark");
        if (!button.disabled) button.click();
        assert(doc.querySelector('.study-notice[role="alert"]').checkVisibility(), "Reading storage failure was hidden");
        assert(button.disabled, "Unsavable bookmarks still appear interactive");
        doc.querySelector(".study-library-toggle").click();
        assert(doc.querySelector(".saved-issue").checkVisibility(), "Saved dialog omits the storage failure");
        frame.contentWindow.__storageMode = "ok";
        doc.querySelector('[data-reading-action="retry"]').click();
        assert(!button.disabled && !doc.querySelector(".saved-issue").checkVisibility(), "Retry did not recover reading storage");
      } finally { frame.remove(); }
    }
    const corruptReading = await mount(guide, {
      width: 320, seeds: [[readingKey, "{"], [originals[0][0], "existing-exam-attempt"]],
    });
    try {
      await tick(); await tick();
      const doc = corruptReading.contentDocument;
      const store = corruptReading.contentWindow.__store;
      assert(store.get(readingKey) === "{", "Corrupt reading data was silently replaced");
      doc.querySelector(".study-library-toggle").click();
      const dialog = doc.querySelector(".study-saved-dialog");
      dialog.querySelector('[data-reading-action="reset"]').click();
      assert(store.get(readingKey) === "{" && dialog.querySelector(".saved-reset-confirm").checkVisibility(), "Reading reset lacks confirmation");
      dialog.querySelector('[data-reading-action="cancel-reset"]').click();
      assert(store.get(readingKey) === "{", "Cancelling reset changed reading data");
      dialog.querySelector('[data-reading-action="reset"]').click();
      dialog.querySelector('[data-reading-action="confirm-reset"]').click();
      assert(JSON.parse(store.get(readingKey)).bookmarks.length === 0
        && store.get(originals[0][0]) === "existing-exam-attempt", "Reading reset changed exam progress");
    } finally { corruptReading.remove(); }
    const landscape = await mount(guide, { width: 844, height: 390, seed: [readingKey, readingSnapshot] });
    try {
      landscape.contentDocument.querySelector(".study-library-toggle").click();
      const bounds = landscape.contentDocument.querySelector(".study-saved-dialog").getBoundingClientRect();
      assert(bounds.top >= 0 && bounds.bottom <= 390 && bounds.left >= 0 && bounds.right <= 844, "Saved dialog does not fit phone landscape");
    } finally { landscape.remove(); }
    const malformedLink = await mount(guide, { width: 390, hash: "%E0%A4%A" });
    try {
      await tick(); await tick();
      const doc = malformedLink.contentDocument;
      assert(doc.querySelector('.study-notice[role="alert"]').textContent.includes("invalid section fragment")
        && !doc.querySelector(".section-bookmark").disabled
        && malformedLink.contentWindow.__errors.length === 0, "Malformed section link prevented reading controls from starting");
    } finally { malformedLink.remove(); }
  }
  await checkReadingLibrary();
  assert(expectedDiagrams.size > 0 && diagrams.size === expectedDiagrams.size
    && [...expectedDiagrams].every((source) => diagrams.has(source)), "Not every referenced diagram was decoded");
  let svgTextBoundsChecked = 0;
  for (const source of diagrams) {
    const response = await fetch(new URL(source, base), { cache: "no-store" });
    assert(response.ok, `Could not read SVG: ${source}`);
    const markup = await response.text();
    const frame = await mount(`<html><head></head><body>${markup}</body></html>`, { width: 680, noScripts: true });
    try {
      const doc = frame.contentDocument;
      await doc.fonts.ready;
      const svg = doc.querySelector("svg");
      const { width, height } = svg.viewBox.baseVal;
      for (const text of svg.querySelectorAll("text")) {
        const bounds = text.getBBox();
        assert(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width
          && bounds.y + bounds.height <= height, `${source}: clipped text: ${text.textContent}`);
        const card = text.closest(".learning-card");
        if (card) {
          const box = card.querySelector("rect").getBBox();
          assert(bounds.x >= box.x + 8 && bounds.x + bounds.width <= box.x + box.width - 8
            && bounds.y >= box.y + 4 && bounds.y + bounds.height <= box.y + box.height - 4,
          `${source}: text escapes its panel: ${text.textContent}`);
        }
        svgTextBoundsChecked++;
      }
    } finally { frame.remove(); }
  }
  assert(originals.every(([key, value]) => localStorage.getItem(key) === value), "Real saved attempts were modified");
  assert(!document.querySelector("iframe[data-experience-test]"), "Test iframe left behind");
  return { reports, questionsExercised: 138, diagramsDecoded: diagrams.size, svgTextBoundsChecked,
    responsivePages: responsiveFiles.length, responsiveChecks: responsiveFiles.length * viewports.length, viewports,
    mobileTypography: "readable body, answers, code, captions, tables, reduced exam gutters, and 200% text size",
    responsiveExamStates: ["start", "question", "review", "confirm", "results"],
    readingBookmarks: "add, toggle, remove, and cross-tab updates",
    readingResume: "fractional position, overview link, and explicit-anchor priority",
    readingStorage: "visible failures and confirmed recovery without changing exam attempts",
    noScriptAnswerKeys: "inert and hidden", resumeWithStaleHash: "saved cursor retained",
    clipboardFallbacks: true, storageFailures: "visible", realClipboardUsed: false,
    realSavedAttemptsUntouched: true, corruptSaves: "confirmed replacement", invalidBank: "visible failure without exposed keys" };
};
