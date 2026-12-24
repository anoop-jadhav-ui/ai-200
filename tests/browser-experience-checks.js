window.runAI200ExperienceChecks = async function (options) {
  "use strict";
  const { headersOnly = false, topicMenuOnly = false, annotationsOnly = false, annotationPlacementOnly = false, completionOnly = false, readingIndicatorsOnly = false, readingResumeOnly = false, themeOnly = false, readingDockOnly = false, labsOnly = false, pullRefreshOnly = false } = options || {};
  const base = new URL("..", document.currentScript?.src || new URL("tests/browser-experience-checks.js", document.baseURI)).href;
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const colorChannels = (color) => {
    const values = color.startsWith("#")
      ? [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
      : color.match(/[\d.]+/g).slice(0, 3).map((value) => Number(value) / (color.startsWith("color(srgb") ? 1 : 255));
    assert(values.length === 3 && values.every((value) => Number.isFinite(value) && value >= 0 && value <= 1),
      `Unsupported color in palette check: ${color}`);
    return values;
  };
  const luminance = (color) => {
    const channels = colorChannels(color).map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  };
  const contrastRatio = (foreground, background) => {
    const pair = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
    return (pair[1] + .05) / (pair[0] + .05);
  };
  const assertWarm = (color, label) => {
    const [red, green, blue] = colorChannels(color);
    assert(red >= green && red >= blue, `${label} retains a green/blue-dominant color: ${color}`);
  };
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  const openSaved = (doc) => {
    const menu = doc.querySelector(".site-menu-toggle");
    if (menu.getAttribute("aria-expanded") !== "true") menu.click();
    doc.querySelector(".study-library-toggle").click();
  };
  const revealAncestors = (element) => {
    const opened = [];
    for (let node = element.parentElement; node; node = node.parentElement) {
      if (node.tagName === "DETAILS" && !node.open) {
        node.open = true;
        opened.push(node);
      }
    }
    return () => { for (const node of opened) node.open = false; };
  };
  const files = [
    "04-practice-exam-a.html", "05-practice-exam-b.html",
    "09-practice-exam-c.html", "11-service-and-integration-scenarios.html",
  ];
  const originals = files.map((file) => {
    const key = `ai200.practice.v1:${file.replace(".html", "")}`;
    return [key, localStorage.getItem(key)];
  });
  const readingKey = "ai200.reading.v1";
  const learningKey = "ai200.learning.v1";
  const themeKey = "ai200.theme.v1";
  const legacyPaletteKey = "ai200.palette.v1";
  const textSizeKey = "ai200.text-size.v1";
  originals.push([readingKey, localStorage.getItem(readingKey)]);
  originals.push([learningKey, localStorage.getItem(learningKey)]);
  originals.push([themeKey, localStorage.getItem(themeKey)]);
  originals.push([legacyPaletteKey, localStorage.getItem(legacyPaletteKey)]);
  originals.push([textSizeKey, localStorage.getItem(textSizeKey)]);
  const diagrams = new Set();
  const expectedDiagrams = new Set();
  const reports = [];
  const paletteContrasts = [];
  let firstAttempt;

  function checkLabsAppearance(doc) {
    const labs = doc.querySelector('.site-nav a[href="03-lab-workbook.html"]');
    const style = doc.defaultView.getComputedStyle(labs);
    const tokens = doc.defaultView.getComputedStyle(doc.documentElement);
    const token = (name) => colorChannels(tokens.getPropertyValue(`--${name}`).trim()).join();
    assert(labs.checkVisibility() && labs.querySelector(".nav-icon").checkVisibility()
      && style.textDecorationLine === "none"
      && colorChannels(style.color).join() === token(labs.hasAttribute("aria-current") ? "accent" : "text")
      && labs.getBoundingClientRect().height >= 44 && labs.getBoundingClientRect().width >= 44,
    "The Labs menu row loses its icon, typography, or touch target");
  }

  async function load(file) {
    const response = await fetch(new URL(file, base), { cache: "no-store" });
    assert(response.ok, `Could not load ${file}`);
    const html = await response.text();
    for (const match of html.matchAll(/<img\b[^>]*\bsrc="(assets\/diagrams\/[^"]+)"/g)) {
      expectedDiagrams.add(match[1]);
    }
    return html;
  }

  async function mount(html, { width = 1100, height = 850, seed = null, seeds = [], storage = "ok", clipboard = "ok", noScripts = false, hash = "", systemDark = null, navigationType = null, historyEntry = null } = {}) {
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
      ${navigationType === null ? "" : `
      const nativeEntries = performance.getEntriesByType.bind(performance);
      performance.getEntriesByType = type => type === "navigation"
        ? [{ type: ${JSON.stringify(navigationType)} }] : nativeEntries(type);
      `}
      ${historyEntry === null ? "" : `history.replaceState({ ai200Reading: ${JSON.stringify(historyEntry)} }, "");`}
      ${systemDark === null ? "" : `
      const nativeMatchMedia = window.matchMedia.bind(window);
      const themeMedia = new EventTarget();
      themeMedia.matches = ${JSON.stringify(systemDark)};
      window.matchMedia = query => query === "(prefers-color-scheme: dark)" ? themeMedia : nativeMatchMedia(query);
      window.__setSystemDark = dark => { themeMedia.matches = dark; themeMedia.dispatchEvent(new Event("change")); };
      `}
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
    await frame.contentWindow.AI200Sync?.ready;
    await tick();
    return frame;
  }

  async function checkReadingLayout() {
    const lesson = await load("guide-12-containerized-azure-app-service-c3.html");
    for (const width of [320, 768, 1100, 1600, 1920]) {
      const seeds = width <= 768 ? [[themeKey, "dark"], [textSizeKey, "150"]] : [];
      const frame = await mount(lesson, { width, seeds });
      try {
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        const main = doc.querySelector("main");
        assert(win.getComputedStyle(main).backgroundColor === "rgba(0, 0, 0, 0)",
          `${width}px: The reading column must use the page background`);
        const contents = doc.querySelector(".page-contents");
        assert(!contents.open && contents.getBoundingClientRect().bottom <= main.getBoundingClientRect().top,
          `${width}px: Contents must start collapsed above the reading column`);
        const summary = contents.querySelector("summary");
        const closedChevron = win.getComputedStyle(summary, "::after").transform;
        summary.click();
        assert(contents.open && contents.getBoundingClientRect().bottom <= main.getBoundingClientRect().top
          && win.getComputedStyle(main).borderLeftWidth === "0px"
          && doc.documentElement.scrollWidth <= width, `${width}px: Open Contents moves beside the article or causes overflow`);
        const current = contents.querySelector('[aria-current="location"]');
        const subsection = contents.querySelector('[data-contents-level="3"]:not([hidden]) > a');
        const section = contents.querySelector('[data-contents-level="1"]:not([hidden]) > a');
        assert(win.getComputedStyle(summary, "::after").transform !== closedChevron
          && summary.getBoundingClientRect().height >= 44
          && subsection.getBoundingClientRect().left > section.getBoundingClientRect().left
          && contents.scrollWidth <= contents.clientWidth
          && current.querySelector(".contents-current").checkVisibility()
          && contents.querySelector('a:not([aria-current]) .contents-current').checkVisibility() === false,
        `${width}px: Contents lost its open state cue, heading hierarchy, or current section styling`);
        frame.style.width = width < 1100 ? "1280px" : "390px";
        await tick();
        assert(contents.open, `${width}px: Resizing resets the user's Contents selection`);
      } finally { frame.remove(); }
    }
  }

  function assertCenteredDialog(dialog) {
    const probe = dialog.ownerDocument.createElement("div");
    probe.style.cssText = "position:fixed;inset:0;visibility:hidden";
    dialog.ownerDocument.body.append(probe);
    const { width, height } = probe.getBoundingClientRect();
    probe.remove();
    const rect = dialog.getBoundingClientRect();
    assert(rect.left > 0 && rect.right < width && rect.top > 0 && rect.bottom < height
      && Math.abs(rect.left + rect.right - width) <= 2 && Math.abs(rect.top + rect.bottom - height) <= 2,
    `${width}x${height}: ${dialog.className} is not centered with viewport clearance (${rect.left}, ${rect.top}, ${rect.right}, ${rect.bottom})`);
    const heading = dialog.querySelector(".study-dialog-heading h2");
    const intro = dialog.querySelector(".study-dialog-intro");
    const rootSize = parseFloat(dialog.ownerDocument.defaultView.getComputedStyle(dialog.ownerDocument.documentElement).fontSize);
    assert(heading && intro && (!intro.checkVisibility()
      || Math.abs(intro.getBoundingClientRect().top - heading.getBoundingClientRect().bottom - rootSize / 2) <= 0.5),
    `${width}px: ${dialog.className} does not have a .5rem title-to-description gap`);
    const body = dialog.querySelector(".study-dialog-body");
    const bodyFont = parseFloat(dialog.ownerDocument.defaultView.getComputedStyle(dialog).fontSize);
    assert(body && Math.abs(body.getBoundingClientRect().top - heading.parentElement.getBoundingClientRect().bottom - bodyFont) <= 0.5,
      `${width}px: ${dialog.className} does not have the shared 1em gap above its content`);
  }

  if (options?.cornersOnly) {
    const lesson = await load("guide-12-containerized-azure-app-service-c3.html");
    const labs = await load("03-lab-workbook.html");
    const exams = await load("12-exam-center.html");
    for (const [width, theme, scale] of [[320, "dark", "150"], [768, "light", "100"], [1280, "dark", "100"]]) {
      const seeds = [[themeKey, theme], [textSizeKey, scale]];
      const frame = await mount(lesson, { width, seeds });
      try {
        const doc = frame.contentDocument;
        const css = (selector) => doc.defaultView.getComputedStyle(doc.querySelector(selector));
        const corner = (selector) => css(selector).borderTopLeftRadius;
        const surface = corner(".page-contents");
        const control = corner(".theme-toggle");
        const badge = corner(".topic-status-badge");
        assert(parseFloat(surface) > parseFloat(control) && parseFloat(control) > 0
          && parseFloat(badge) > parseFloat(surface), "Surfaces, controls, and pills lose their distinct shapes");
        for (const selector of [".menu-surface", ".topic-details", ".study-article details", ".personal-dialog", ".study-sync-dialog", ".study-saved-dialog"]) {
          assert(corner(selector) === surface, `${selector} does not match the Contents surface`);
        }
        for (const selector of [".site-menu-toggle", ".site-nav a", ".topic-list a", ".page-contents a", ".text-size-stepper", ".personal-dialog .icon-button"]) {
          assert(corner(selector) === control, `${selector} does not match the theme control`);
        }
        assert(corner(".personal-highlight-count") === badge, "Highlight count does not match the topic badge");
        for (const selector of [".page-contents", ".topic-details", ".source-details", ".lesson-annotations"]) {
          const details = doc.querySelector(selector);
          const summary = `${selector} > summary`;
          details.open = false;
          assert(Math.abs(parseFloat(corner(summary)) + 1 - parseFloat(surface)) <= 0.5
            && css(summary).borderBottomLeftRadius === corner(summary), `${selector} has mismatched closed corners`);
          details.open = true;
          assert(css(summary).borderBottomLeftRadius === "0px" && css(summary).borderBottomRightRadius === "0px",
            `${selector} rounds the disclosure seam when open`);
        }
        for (const [suffix, properties] of [
          ["", ["borderRadius", "borderWidth", "paddingInlineStart", "paddingInlineEnd"]],
          [" > summary", ["borderRadius", "padding", "minHeight", "backgroundColor", "fontSize", "fontWeight"]],
        ]) {
          const source = css(`.source-details${suffix}`);
          const extra = css(`.lesson-annotations${suffix}`);
          for (const property of properties) {
            assert(source[property] === extra[property], `Lesson disclosures differ in ${suffix ? "header" : "panel"} ${property}`);
          }
        }
        if (width < 700) {
          assert(corner(".reading-dock-toggle") === control && css(".reading-dock-toggle").borderTopRightRadius === "0px",
            "Reading drawer tab does not match controls or has a rounded seam");
        }
        for (const [page, selector] of [[labs, ".lab-grid .lesson-card a"], [exams, ".exam-card"]]) {
          const other = await mount(page, { width, seeds });
          try {
            const card = other.contentDocument.querySelector(selector);
            assert(other.contentWindow.getComputedStyle(card).borderTopLeftRadius === surface,
              `${selector} does not match the reading surfaces`);
          } finally { other.remove(); }
        }
      } finally { frame.remove(); }
    }
    return { corners: "shared surfaces, controls, pills, and square seams across study pages" };
  }

  if (pullRefreshOnly) {
    assert(navigator.maxTouchPoints && matchMedia("(pointer: coarse)").matches, "Use mobile touch emulation for this check");
    for (const page of ["02-study-guide.html", "03-lab-workbook.html", "12-exam-center.html"]) {
      const frame = await mount(await load(page), { width: 320 });
      try {
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        const status = doc.querySelector(".pull-refresh-status");
        const main = doc.getElementById("main-content");
        assert(status?.hidden && win.getComputedStyle(doc.documentElement).overscrollBehaviorY === "none",
          `${page} did not enable the custom touch refresh`);
        const send = (type, x, y, target = main) => {
          const touch = new win.Touch({ identifier: 1, target, clientX: x, clientY: y });
          const event = new win.TouchEvent(`touch${type}`, {
            bubbles: true, cancelable: true, touches: /end|cancel/.test(type) ? [] : [touch], changedTouches: [touch],
          });
          return !target.dispatchEvent(event);
        };
        const start = (target) => send("start", 120, 140, target);
        start(main.querySelector("a"));
        assert(!send("move", 120, 245) && status.hidden, "A pull starting on a link was intercepted");
        start();
        assert(!send("move", 215, 165) && status.hidden, "Horizontal swipe was intercepted");
        start();
        assert(send("move", 120, 180) && status.textContent === "Pull down to refresh" && status.checkVisibility(),
          "A short pull did not show feedback");
        send("end", 120, 180);
        assert(status.hidden, "A short pull did not reset");
        win.scrollTo({ top: 120, behavior: "instant" });
        assert(win.scrollY > 1, "Fixture could not scroll");
        start();
        assert(!send("move", 120, 245) && status.hidden, "A pull below the page top was intercepted");
        win.scrollTo({ top: 0, behavior: "instant" });
        start();
        send("move", 120, 245);
        assert(status.dataset.phase === "ready" && status.textContent === "Release to refresh",
          "Crossing the threshold did not arm refresh");
        send("cancel", 120, 245);
        assert(status.hidden, "Touch cancellation left refresh armed");
        if (page === "02-study-guide.html") {
          const reloaded = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
          start();
          send("move", 120, 245);
          send("end", 120, 245);
          await Promise.race([reloaded, new Promise((_, reject) => setTimeout(() => reject(new Error("Pull did not reload the page")), 5000))]);
          assert(frame.contentDocument !== doc, "An armed pull did not create a new document");
        }
      } finally {
        frame.remove();
      }
    }
    assert(originals.every(([key, value]) => localStorage.getItem(key) === value), "Real saved data was modified");
    return { pullRefresh: "Guide, Labs, and Exam Center; touch feedback, reload, and gesture exclusions" };
  }
  if (headersOnly) {
    await checkReadingLayout();
    await checkTextSize();
    return { headerScaling: "desktop and mobile across the available text sizes, aligned settings, and a stable More icon with a distinct open state" };
  }
  if (annotationsOnly || annotationPlacementOnly) {
    await checkAnnotations(annotationPlacementOnly);
    return { personalHighlights: annotationPlacementOnly ? "at the bottom right of the selection with viewport-edge fallback"
      : "all lessons, dialog access, legacy saves, touch selection, and isolated recovery" };
  }
  if (topicMenuOnly) {
    await checkTopicMenu();
    return { topicMenu: "menu button ends the header, every lesson is listed by chapter with the current one marked, touch-sized links, no overflow at enlarged text, Escape and topic selection close it" };
  }
  if (completionOnly) {
    await checkCompletionBadges();
    return { completion: "responsive completion badges, reversible progress, and serialized progress saves" };
  }
  if (readingIndicatorsOnly) {
    await checkReadingIndicators();
    return { readingIndicators: "responsive section title, toolbar alignment, page progress, and denied storage" };
  }
  if (readingDockOnly) {
    await checkReadingDock();
    return { readingDock: "phone side drawer: arrow-only collapsed tab, open panel, Escape, Bookmark, Top, Bottom, Highlights focus return, wide toolbar unchanged, and visible storage errors" };
  }
  if (readingResumeOnly) {
    await checkReadingResume();
    assert(originals.every(([key, value]) => localStorage.getItem(key) === value), "Real saved data was modified");
    assert(!document.querySelector("iframe[data-experience-test]"), "Test iframe left behind");
    return { readingResume: "official headings, fractional positions, Back history checkpoints, stale-hash refresh, deliberate section links, enlarged text, legacy positions, and visible storage failures" };
  }
  if (labsOnly) {
    await checkLabImplementations();
    assert(originals.every(([key, value]) => localStorage.getItem(key) === value), "Real saved data was modified");
    assert(!document.querySelector("iframe[data-experience-test]"), "Test iframe left behind");
    return { labs: "lab index, saved resume link, enlarged text, and collapsed/deep-linked implementations" };
  }
  if (themeOnly) {
    await checkTheme();
    return { theme: "Slate light/dark, device and no-script defaults, saved mode, retired palette, print, and storage failures" };
  }

  async function checkCompletionBadges() {
    const html = await load("02-study-guide.html");
    const landing = new DOMParser().parseFromString(html, "text/html");
    assert(!landing.querySelector(".page-contents"), "The guide landing page should not have a Contents disclosure");
    const config = JSON.parse(landing.querySelector("#guide-learning-data").textContent);
    const first = config.lessons[0];
    const state = { schema: 1, completed: [first.id], lastLesson: first.id, highlights: true };
    for (const systemDark of [false, true]) {
      const frame = await mount(html, { width: 320, systemDark, seed: [learningKey, JSON.stringify(state)] });
      try {
        const doc = frame.contentDocument, win = frame.contentWindow;
        const badge = doc.querySelector(`[data-lesson-badge="${first.id}"]`);
        revealAncestors(badge);
        const dashboard = doc.querySelector("[data-learning-panel]");
        const guideProgress = dashboard.querySelector("progress");
        assert(win.__errors.length === 0, win.__errors.join("; "));
        assert(dashboard.querySelector("h2").textContent.trim() === "Study guide progress"
          && config.lessons.length === 36
          && doc.querySelectorAll("[data-learning-track]").length === 2
          && Math.abs(guideProgress.value / guideProgress.max - 1 / 36) < .0001,
        "Study guide progress must count only completed Python and Azure lessons");
        assert(!badge.hidden && [...doc.querySelectorAll("[data-lesson-badge]")].every((item) => item === badge || item.hidden),
          "Unfinished lesson cards should not display status badges");
        for (const theme of ["light", "dark", null]) {
          if (theme) doc.documentElement.dataset.theme = theme;
          else delete doc.documentElement.dataset.theme;
          const style = win.getComputedStyle(badge);
          const [red, green, blue] = colorChannels(style.backgroundColor);
          assert(green > red && green > blue && contrastRatio(style.color, style.backgroundColor) >= 4.5,
            `Completed badge must be green with readable text in ${theme || "system"} mode`);
          assert(win.getComputedStyle(badge, "::before").content.includes("\u2713")
            && badge.textContent === "Complete", "Completed badge lost its checkmark or explicit status");
          for (const width of [320, 390, 768, 1280]) {
            frame.style.width = `${width}px`;
            for (const size of ["16px", "32px"]) {
              doc.documentElement.style.fontSize = size;
              const bounds = badge.getBoundingClientRect(), card = badge.closest("a").getBoundingClientRect();
              assert(bounds.left >= card.left && bounds.right <= card.right && doc.documentElement.scrollWidth <= width,
                `Completed badge overflows at ${width}px and ${size} text`);
            }
          }
        }
        win.__store.set(learningKey, JSON.stringify({ ...state, completed: [] }));
        win.dispatchEvent(new win.StorageEvent("storage", { key: learningKey }));
        assert(badge.hidden && !badge.checkVisibility() && badge.textContent === "" && badge.dataset.complete === "false"
          && win.getComputedStyle(badge, "::before").content === "none",
        "Reversing completion must remove the status badge");
        win.__store.set(learningKey, JSON.stringify(state));
        win.dispatchEvent(new win.StorageEvent("storage", { key: learningKey }));
        assert(!badge.hidden && badge.textContent === "Complete" && badge.dataset.complete === "true",
          "Completing the lesson again fails to restore its achievement badge");
      } finally { frame.remove(); }
    }
    const lesson = (await load(first.path)).replace(/<script src="assets\/study-sync\.js[^"]*" defer><\/script>/, `<script>
      window.AI200Sync = { ready: Promise.resolve({
        getItem: key => localStorage.getItem(key),
        setItem: (key, value) => key !== ${JSON.stringify(learningKey)} ? localStorage.setItem(key, value)
          : new Promise(resolve => { window.__finishProgressSave = () => {
            localStorage.setItem(key, value);
            resolve();
          }; })
      }) };
    </script>`);
    const pending = await mount(lesson, { width: 390 });
    try {
      const doc = pending.contentDocument, win = pending.contentWindow;
      const control = doc.querySelector("[data-complete-lesson]");
      assert(!control.hidden && control.disabled && control.nextElementSibling.textContent.includes("Saving"),
        "Completion must explain and wait for the pending startup progress write");
      win.__finishProgressSave();
      await tick();
      assert(!control.disabled, "Completion stayed disabled after progress initialized");
      control.click();
      const save = win.__finishProgressSave;
      control.click();
      assert(control.disabled && win.__finishProgressSave === save,
        "A second tap started a competing completion write");
      save();
      await tick();
      assert(!control.disabled && control.getAttribute("aria-pressed") === "true"
        && JSON.parse(win.__store.get(learningKey)).completed.includes(first.id),
      "Completion did not confirm the finished write");
    } finally { pending.remove(); }
  }

  async function checkLegacyExamAttempts() {
    const versions = [
      "77c1b057297a05968c40e679019eb8cf8dea7f0a5ee805f8e02ededc0caf616c",
      "3d733f23fcfef1b606db2b36d59fc04961598c6655952436f9008d8ece81910c",
      "3b6d7d295413e128f177c9cea176ddf1931da3c851f375749b4d441835e25b36",
      "ca3b8617ea0ff450e113cd735a27a4634bb61ba426f0c44165c6604bedb78282",
    ];
    for (const [index, file] of files.entries()) {
      const html = await load(file);
      const article = new DOMParser().parseFromString(html, "text/html").querySelector("article");
      const source = article.querySelector("template[data-exam-source]").content;
      const heading = [...source.querySelectorAll("h3")].find((node) => /^(Q|S)\d/.test(node.textContent));
      const id = heading.textContent.match(/^(?:Q|S)(\d+(?:\.\d+)?)/)[1];
      const row = [...source.querySelectorAll("tr")].find((item) => item.cells[0]?.textContent.trim() === id);
      const selected = row.cells[1].textContent.trim().split(", ");
      const key = `ai200.practice.v1:${file.replace(".html", "")}`;
      const active = { schema: 1, bankVersion: versions[index], attemptId: "pre-cleanup-attempt",
        status: "active", startedAt: 1000, submittedAt: null, index: 0,
        answers: { [id]: selected }, flagged: [id] };
      for (const status of ["active", "submitted", "incompatible"]) {
        const saved = status === "submitted" ? { ...active, status, submittedAt: 2000 }
          : status === "incompatible" ? { ...active, bankVersion: "0".repeat(64) } : active;
        const snapshot = JSON.stringify(saved);
        const frame = await mount(html, { width: 390, seed: [key, snapshot] });
        try {
          const doc = frame.contentDocument, root = doc.querySelector("article");
          if (status === "active") {
            const resume = root.querySelector('[data-action="resume"]');
            assert(resume, `${file}: a previously published active attempt cannot resume`);
            resume.click();
            assert(root.querySelector(".exam-question").id === heading.id
              && [...root.querySelectorAll("input:checked")].map((input) => input.value).join() === selected.join()
              && root.querySelector('[data-action="flag"]').textContent.includes("Unflag question"),
            `${file}: legacy selections, question position, or flags were lost`);
          } else if (status === "submitted") {
            assert(root.dataset.examView === "results" && !root.querySelector("input")
              && root.querySelector(".exam-score strong").textContent === `1 / ${article.dataset.examCount}`,
            `${file}: previously submitted results cannot be restored`);
          } else {
            assert(!root.querySelector('[data-action="resume"]')
              && root.querySelector("[data-storage-message]").textContent.includes("incompatible"),
            `${file}: an unknown question-bank version was accepted`);
          }
          assert(frame.contentWindow.__store.get(key) === snapshot && !frame.contentWindow.__errors.length,
            `${file}: reading an old attempt overwrote saved data or raised errors`);
        } finally { frame.remove(); }
      }
    }
  }
  await checkLegacyExamAttempts();

  async function checkLabImplementations() {
    const html = await load("03-lab-workbook.html");
    const workerPage = "lab-l4-container-apps-revisions-and-event-driven-scaling.html";
    const workerHtml = await load(workerPage);
    const section = "w11-a-continuous-worker-with-a-shared-transactional-ledger";
    const full = new DOMParser().parseFromString(await load("03-lab-workbook-full.html"), "text/html");
    assert([...full.querySelectorAll("details > summary")].filter((summary) => summary.textContent.startsWith("Implementation W")).length === 14,
      "The full workbook lost required implementation sections");
    const legacy = new DOMParser().parseFromString(html, "text/html");
    const fallback = legacy.getElementById(section)?.querySelector("a");
    assert(fallback?.closest("noscript") && fallback.getAttribute("href") === `${workerPage}#${section}`,
      "An old workbook fragment needs a direct fallback link when scripts are disabled");
    for (const width of [320, 1440]) {
      const prior = { section, label: "Worker implementation", fraction: .23, atTop: false, updatedAt: 1 };
      const previousVisit = JSON.stringify({ schema: 1, bookmarks: [], lastPage: workerPage,
        positions: { [workerPage]: prior } });
      const frame = await mount(workerHtml, { width, seed: [readingKey, previousVisit],
        hash: "l4-container-apps-revisions-and-event-driven-scaling", navigationType: "navigate" });
      try {
        const doc = frame.contentDocument, win = frame.contentWindow;
        const implementations = [...doc.querySelectorAll("details")]
          .filter((detail) => detail.querySelector(":scope > summary")?.textContent.startsWith("Implementation W"));
        assert(implementations.length === 2 && implementations.every((detail) => !detail.open),
          "L4 should show only its two implementations, closed by default");
        const worker = doc.getElementById("w11-a-continuous-worker-with-a-shared-transactional-ledger");
        assert(worker && !worker.closest("details").open, "Worker implementation is not initially collapsed");
        const summary = worker.closest("details").querySelector("summary");
        await new Promise((resolve) => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve)));
        assert(win.__store.get(readingKey) === previousVisit,
          "Opening a lab at its title overwrote the previous reading position");
        assert(doc.querySelector('article a[href="03-lab-workbook.html#before-any-azure-lab"]')?.checkVisibility(),
          "A standalone Azure lab lacks a visible link to the safety checklist");
        win.dispatchEvent(new win.Event("wheel"));
        win.scrollTo({ top: summary.getBoundingClientRect().top + win.scrollY
          - doc.querySelector(".site-header").offsetHeight - doc.querySelector(".reading-tools").offsetHeight - 24,
        behavior: "instant" });
        await new Promise((resolve) => win.setTimeout(resolve, 350));
        const saved = JSON.parse(win.__store.get(readingKey)).positions[workerPage];
        assert(doc.getElementById(saved.section).checkVisibility()
          && saved.updatedAt > prior.updatedAt
          && !/^W\d+/.test(doc.querySelector(".reading-current").textContent),
        "A collapsed implementation became the current or saved reading section");
        win.location.hash = worker.id;
        await tick(); await tick();
        assert(worker.closest("details").open && worker.checkVisibility()
          && worker.closest("details").querySelector("[data-copy-code]"),
        "A direct implementation link did not reveal its heading and usable code controls");
        assert(doc.documentElement.scrollWidth <= width && win.__errors.length === 0,
          "Expanded implementation overflows or raises browser errors");
      } finally { frame.remove(); }
      const state = { schema: 1, bookmarks: [], lastPage: "03-lab-workbook.html",
        positions: { "03-lab-workbook.html": { section, label: "Worker implementation",
          fraction: 0, atTop: false, updatedAt: 1 } } };
      const snapshot = JSON.stringify(state);
      const resumed = await mount(html, { width, seed: [readingKey, snapshot],
        seeds: [[textSizeKey, "150"], [themeKey, width === 320 ? "dark" : "light"]] });
      try {
        const doc = resumed.contentDocument, win = resumed.contentWindow;
        await new Promise((resolve) => win.setTimeout(resolve, 350));
        const cards = [...doc.querySelectorAll(".lab-grid a")];
        const resume = doc.querySelector("[data-lab-resume]");
        const categories = [...doc.querySelectorAll(".lab-index h3")].map((heading) => heading.textContent.trim());
        assert(cards.length === 13 && new Set(cards.map((link) => new URL(link.href).pathname)).size === 13
          && categories.join("|") === "Start locally|Practice Azure services|Capstone"
          && cards.every((link) => !doc.getElementById(link.hash.slice(1)))
          && doc.querySelector('article a[href="03-lab-workbook-full.html"]')
          && doc.documentElement.scrollWidth <= width,
        "The lab index must link to 13 separate pages without overflowing at enlarged text");
        assert(win.scrollY === 0 && !doc.getElementById(section)
          && !doc.getElementById("portal-walkthrough-create-connect-and-inspect").closest("details").open
          && !resume.hidden && resume.getAttribute("href") === `${workerPage}?resume=1#${section}`
          && win.__store.get(readingKey) === snapshot,
        "Opening the Labs index expanded content, lost the resume link, or overwrote the saved position");
      } finally { resumed.remove(); }
    }
  }
  await checkLabImplementations();

  async function checkRetiredSavedPages() {
    const html = await load("02-study-guide.html");
    const config = JSON.parse(new DOMParser().parseFromString(html, "text/html")
      .getElementById("study-library-data").textContent);
    for (const width of [320, 1280]) {
      const retained = { page: "03-lab-workbook.html", section: "l0-build-the-developer-foundation",
        label: "Lab workbook", createdAt: 1 };
      const entries = [retained, ...Object.entries(config.retiredPages).map(([page, label]) =>
        ({ page, label, section: "saved-section", createdAt: 2 }))];
      const state = { schema: 1, bookmarks: entries, positions: Object.fromEntries(entries.map((entry) =>
        [entry.page, { section: entry.section, label: entry.label, fraction: .4, atTop: false, updatedAt: entry.createdAt }])),
      lastPage: entries.at(-1).page };
      const snapshot = JSON.stringify(state);
      const frame = await mount(html, { width, seeds: [[readingKey, snapshot], ["ai200.practice.v1:untouched", "existing attempt"]] });
      try {
        const doc = frame.contentDocument, win = frame.contentWindow;
        openSaved(doc);
        const dialog = doc.querySelector(".study-saved-dialog");
        assert(dialog.querySelector(".saved-issue").hidden && win.__store.get(readingKey) === snapshot,
          "Removed pages damaged or silently rewrote the saved library");
        assert(dialog.querySelectorAll(".saved-section-link:not(a)").length === entries.length - 1
          && [...dialog.querySelectorAll(".saved-section-link:not(a)")].every((item) => item.textContent.includes("page removed")),
        "Removed pages must remain explicitly unavailable, not dead links");
        assert([...dialog.querySelectorAll("a")].every((link) => !Object.hasOwn(config.retiredPages, link.getAttribute("href").split("?")[0])),
          "Saved still navigates to a removed page");
        for (const row of [...dialog.querySelectorAll(".saved-entry")]) {
          if (row.querySelector(".saved-section-link:not(a)")) row.querySelector(".saved-remove").click();
        }
        const saved = JSON.parse(win.__store.get(readingKey));
        assert(saved.bookmarks.length === 1 && saved.bookmarks[0].page === retained.page
          && JSON.stringify(saved.positions) === JSON.stringify(state.positions) && saved.lastPage === state.lastPage
          && win.__store.get("ai200.practice.v1:untouched") === "existing attempt",
        "Removing retired entries changed retained reading data or exam attempts");
        assert(dialog.scrollWidth <= dialog.clientWidth + 1 && win.__errors.length === 0,
          "Retired saved entries overflow or raise browser errors");
      } finally { frame.remove(); }
    }
  }
  await checkRetiredSavedPages();

  function setSystem(frame, dark) {
    for (const sheet of frame.contentDocument.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (rule.media?.mediaText.includes("prefers-color-scheme: dark") || rule === frame.__darkRule) {
          frame.__darkRule = rule;
          rule.media.mediaText = dark ? "all" : "not all";
        }
      }
    }
    frame.contentWindow.__setSystemDark(dark);
  }

  async function checkTheme() {
    const home = await load("02-study-guide.html");
    const probedHome = home.replace(/(<script\b[^>]*src="assets\/theme\.js[^"]*"[^>]*><\/script>)/,
      '$1<script>window.__themeBeforeStyles = document.documentElement.dataset.theme ?? null;</script>');
    assert(probedHome !== home, "Theme restoration script is missing");
    const retained = [
      [readingKey, JSON.stringify({ schema: 1, bookmarks: [], positions: {}, lastPage: null })],
      [learningKey, JSON.stringify({ schema: 1, completed: [], lastLesson: null, highlights: true })],
      ["ai200.practice.v1:untouched", "existing attempt"],
      [legacyPaletteKey, "warm"],
    ];
    const backgrounds = { light: "rgb(246, 248, 250)", dark: "rgb(22, 27, 34)" };
    function palette(frame) {
      const style = frame.contentWindow.getComputedStyle(frame.contentDocument.documentElement);
      return JSON.stringify(Array.from(style).filter((name) => name.startsWith("--") && name !== "--site-header-height")
        .sort().map((name) => [name, style.getPropertyValue(name).trim()]));
    }
    const automatic = await mount(probedHome, { width: 390, systemDark: false, seeds: retained });
    const palettes = {};
    let saved;
    try {
      const win = automatic.contentWindow;
      const doc = automatic.contentDocument;
      const button = doc.querySelector(".theme-toggle");
      assert(!doc.querySelector("[data-study-palette]"), "The retired palette picker is still present");
      for (const dark of [false, true]) {
        setSystem(automatic, dark);
        const theme = dark ? "dark" : "light";
        assert(button.dataset.mode === theme && !doc.documentElement.hasAttribute("data-theme")
          && !win.__store.has(themeKey) && win.getComputedStyle(doc.body).backgroundColor === backgrounds[theme],
        "Slate does not follow system changes without saving an override, or the retired palette still applies");
        palettes[theme] = palette(automatic);
      }
      button.focus();
      button.click();
      assert(doc.documentElement.dataset.theme === "light" && win.__store.get(themeKey) === "light"
        && doc.activeElement === button && button.getAttribute("aria-label") === "Switch to dark mode",
      "Light mode was not applied, saved, or keyboard accessible");
      saved = [...win.__store];
      setSystem(automatic, false);
      setSystem(automatic, true);
      assert(palette(automatic) === palettes.light, "System preference overrode the selected light mode");
      assert(retained.every(([key, value]) => win.__store.get(key) === value), "Theme switching changed existing saved study data");
      win.__store.set(themeKey, "dark");
      win.dispatchEvent(new win.StorageEvent("storage", { key: themeKey, newValue: "dark" }));
      assert(doc.documentElement.dataset.theme === "dark" && button.dataset.mode === "dark",
        "Theme choice did not synchronize from another tab");
      win.__store.set(themeKey, "light");
      win.dispatchEvent(new win.PageTransitionEvent("pageshow", { persisted: true }));
      assert(doc.documentElement.dataset.theme === "light" && button.dataset.mode === "light",
        "Returning to a cached page did not refresh the saved theme");
      setSystem(automatic, false);
      win.__store.delete(themeKey);
      win.dispatchEvent(new win.StorageEvent("storage", { key: null }));
      assert(!doc.documentElement.hasAttribute("data-theme") && button.dataset.mode === "light"
        && palette(automatic) === palettes.light, "Clearing the saved preference did not restore the system theme");
    } finally { automatic.remove(); }
    for (const theme of ["light", "dark"]) {
      const frame = await mount(probedHome, { width: 390, systemDark: theme !== "dark", seeds: [[themeKey, theme]] });
      try {
        setSystem(frame, theme !== "dark");
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        assert(win.__themeBeforeStyles === theme && palette(frame) === palettes[theme]
          && win.getComputedStyle(doc.documentElement).colorScheme === theme,
        `Saved ${theme} mode was not restored before styles or does not override the opposite system preference`);
        if (theme === "dark") {
          const print = Array.from(doc.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules))
            .filter((rule) => rule.media?.mediaText === "print");
          print.forEach((rule) => { rule.media.mediaText = "all"; });
          assert(win.getComputedStyle(doc.documentElement).colorScheme === "light"
            && win.getComputedStyle(doc.body).color === "rgb(0, 0, 0)", "Explicit dark mode overrides print colors");
          print.forEach((rule) => { rule.media.mediaText = "print"; });
        }
        doc.querySelector(".theme-toggle").click();
        assert(win.__store.get(themeKey) === (theme === "light" ? "dark" : "light"),
          "Theme switch cannot save the opposite mode");
      } finally { frame.remove(); }
    }
    for (const html of [probedHome, await load("guide-46-a-reusable-troubleshooting-method.html")]) {
      const frame = await mount(html, { width: 390, seeds: saved });
      try {
        assert(frame.contentDocument.documentElement.dataset.theme === "light" && palette(frame) === palettes.light,
          "Saved theme was lost after reload or page navigation");
      } finally { frame.remove(); }
    }
    for (const storage of ["read-denied", "write-denied", "invalid"]) {
      const frame = await mount(home, { width: 390, systemDark: true, storage,
        seeds: storage === "invalid" ? [[themeKey, "sepia"]] : [] });
      try {
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        const button = doc.querySelector(".theme-toggle");
        const issue = doc.getElementById("theme-storage-issue");
        if (storage === "write-denied") {
          button.click();
          assert(doc.documentElement.dataset.theme === "light" && !win.__store.has(themeKey)
            && issue.textContent.includes("this page only"), "Unsaved theme was not usable or was presented as saved");
        }
        assert(!button.hidden && !issue.hidden && win.__errors.length === 0, "Theme storage failure was hidden or broke the controls");
        if (storage !== "read-denied") {
          win.__storageMode = "ok";
          button.click();
          assert(issue.hidden && ["light", "dark"].includes(win.__store.get(themeKey)), "Theme storage cannot recover on the next choice");
        }
      } finally { frame.remove(); }
    }
    const noScript = await mount(home, { noScripts: true, systemDark: false });
    try {
      const doc = noScript.contentDocument;
      assert(doc.querySelector(".theme-toggle").hidden, "Nonfunctional theme toggle appears without JavaScript");
      for (const dark of [false, true]) {
        setSystem(noScript, dark);
        assert(noScript.contentWindow.getComputedStyle(doc.body).backgroundColor === backgrounds[dark ? "dark" : "light"],
          "Slate does not follow system appearance without JavaScript");
      }
    } finally { noScript.remove(); }
  }
  await checkTheme();

  async function checkReadingIndicators() {
    const html = await load("guide-12-containerized-azure-app-service-c3.html");
    for (const width of [320, 794, 1280]) {
      for (const size of [100, 150]) {
        const frame = await mount(html, { width, seeds: [[textSizeKey, String(size)]] });
        try {
          const doc = frame.contentDocument, win = frame.contentWindow;
          const tools = doc.querySelector(".reading-tools");
          const label = tools.querySelector(".reading-current");
          const progress = doc.querySelector(".page-scroll-progress");
          const settle = () => new Promise((resolve) => win.setTimeout(resolve, 100));
          win.scrollTo({ top: 0, behavior: "instant" });
          await settle();
          assert(label.textContent === doc.querySelector("h1 .heading-label, h1").textContent.trim()
            && progress.value === 0 && progress.getAttribute("aria-label") === "Page scroll progress",
          "Reading indicators do not start with the lesson title and zero page progress");
          if (width < 700) {
            const dock = tools.querySelector(".reading-dock");
            assert(win.getComputedStyle(tools).position !== "sticky" && win.getComputedStyle(dock).position === "fixed"
              && tools.offsetHeight === 0,
            `${width}px/${size}%: phone reading controls still occupy a sticky bar instead of the side drawer`);
          } else {
            for (const element of [label, tools.querySelector(".reading-actions")]) {
              const box = element.getBoundingClientRect(), parent = tools.getBoundingClientRect();
              assert(box.left >= parent.left - 1 && box.right <= parent.right + 1,
                `${width}px/${size}%: current section or actions overflow the reading toolbar`);
            }
            const toolbarBox = tools.getBoundingClientRect();
            const mainBox = doc.querySelector("main").getBoundingClientRect();
            const articleBox = doc.querySelector(".study-article").getBoundingClientRect();
            const labelBox = label.getBoundingClientRect();
            const actionBox = tools.querySelector(".reading-actions").getBoundingClientRect();
            assert(Math.abs(toolbarBox.left - mainBox.left) <= 2 && Math.abs(toolbarBox.right - mainBox.right) <= 2
              && Math.abs(labelBox.left - articleBox.left) <= 1 && Math.abs(actionBox.right - articleBox.right) <= 1,
            `${width}px/${size}%: lesson toolbar edges or controls are misaligned`);
            assert(win.getComputedStyle(tools).borderBottomStyle !== "none",
              `${width}px/${size}%: lesson toolbar has no separating bottom border`);
          }
          const heading = [...doc.querySelectorAll(".official-heading[id]")]
            .filter((element) => element.checkVisibility())[2];
          assert(heading, "Current-section fixture has no official teaching heading");
          const offset = doc.querySelector(".site-header").offsetHeight
            + (win.getComputedStyle(tools).position === "sticky" ? tools.offsetHeight : 0) + 8;
          win.scrollTo({ top: heading.getBoundingClientRect().top + win.scrollY - offset, behavior: "instant" });
          await settle();
          assert(label.textContent === heading.textContent.trim() && label.title === label.textContent
            && progress.value > 0 && progress.value < 100,
          "Current section does not follow official teaching headings during scrolling");
          win.scrollTo({ top: doc.documentElement.scrollHeight, behavior: "instant" });
          await settle();
          assert(progress.value === 100 && progress.getAttribute("aria-valuetext").includes("0% remaining"),
            "Page progress does not reach 100% at the bottom");
          win.scrollTo({ top: (doc.documentElement.scrollHeight - win.innerHeight) / 2, behavior: "instant" });
          await settle();
          const extras = doc.querySelector(".lesson-annotations");
          extras.open = true;
          await settle();
          const expected = Math.round(win.scrollY / (doc.documentElement.scrollHeight - win.innerHeight) * 100);
          assert(progress.value === expected && progress.value < 100,
            `Expanding the supplement leaves stale page progress: expected ${expected}, got ${progress.value}`);
          win.scrollTo({ top: doc.documentElement.scrollHeight, behavior: "instant" });
          await settle();
          assert(progress.value === 100 && doc.documentElement.scrollWidth <= width,
            "Expanded reading indicators cannot reach the end or cause horizontal scrolling");
          extras.open = false;
          await settle();
          assert(progress.value === 100, "Collapsing the supplement leaves stale page progress");
        } finally { frame.remove(); }
      }
    }
    const denied = await mount(html, { width: 794, storage: "read-denied" });
    try {
      const doc = denied.contentDocument, win = denied.contentWindow;
      win.scrollTo({ top: doc.documentElement.scrollHeight, behavior: "instant" });
      await new Promise((resolve) => win.setTimeout(resolve, 100));
      assert(doc.querySelector(".page-scroll-progress").value === 100
        && doc.querySelector(".reading-current").textContent.trim(),
      "Reading indicators stopped working when browser storage was denied");
    } finally { denied.remove(); }
  }
  await checkReadingIndicators();

  async function checkReadingDock() {
    const until = async (condition, message) => {
      for (let attempt = 0; attempt < 40 && !condition(); attempt += 1) await new Promise((resolve) => setTimeout(resolve, 50));
      assert(condition(), message);
    };
    const pages = [["lesson", await load("guide-12-containerized-azure-app-service-c3.html"), ["Bookmark", "Highlights", "Top", "Bottom"]],
      ["labs", await load("03-lab-workbook.html"), ["Bookmark", "Top", "Bottom"]]];
    for (const [kind, html, actions] of pages) {
      for (const [width, height, size] of [[320, 568, "100"], [390, 844, "100"], [699, 800, "100"], [320, 568, "150"], [390, 844, "125"], [390, 300, "100"]]) {
        const name = `${kind} at ${width}px and ${size}% text`;
        const frame = await mount(html, { width, height, seed: [textSizeKey, size] });
        try {
          const doc = frame.contentDocument, win = frame.contentWindow;
          const tools = doc.querySelector(".reading-tools");
          const dock = doc.querySelector(".reading-dock");
          const toggle = dock.querySelector(".reading-dock-toggle");
          const panel = dock.querySelector(".reading-dock-panel");
          const headerBottom = () => doc.querySelector(".site-header").getBoundingClientRect().bottom;
          const inside = (box) => box.left >= -0.5 && box.right <= width + 0.5 && box.top >= headerBottom() - 0.5 && box.bottom <= height + 0.5;
          const shown = () => [...panel.querySelectorAll(".reading-actions button")].filter((button) => button.checkVisibility());
          assert(doc.querySelectorAll(".reading-dock").length === 1 && tools.contains(dock) && tools.offsetHeight === 0
            && win.getComputedStyle(dock).position === "fixed",
          `${name}: the reading controls are not a single fixed side drawer`);
          assert(toggle.checkVisibility() && !panel.checkVisibility() && shown().length === 0
            && toggle.getAttribute("aria-expanded") === "false" && toggle.getAttribute("aria-controls") === panel.id
            && toggle.getAttribute("aria-label") === "Show page tools",
          `${name}: the collapsed drawer must show only its arrow button`);
          const tab = toggle.getBoundingClientRect();
          const arrowIcon = toggle.querySelector("svg").getBoundingClientRect();
          assert(arrowIcon.width >= 26 && arrowIcon.height >= 26 && arrowIcon.left >= tab.left && arrowIcon.right <= tab.right,
            `${name}: the arrow icon is too small or does not fit its tab`);
          assert(Math.abs(tab.right - doc.documentElement.clientWidth) <= 0.5 && inside(tab)
            && doc.documentElement.scrollWidth <= width,
            `${name}: the collapsed arrow is not on the right edge or causes overflow`);
          assert(tab.width === 32 && tab.height === 52 && Math.abs(tab.top - Math.min(180, height * 0.45)) <= 0.5,
            `${name}: the touch-sized tab is not in its lower right position`);
          if (height >= 568) {
            assert(tab.top >= doc.querySelector(".page-contents > summary").getBoundingClientRect().bottom,
              `${name}: the tab overlaps the Contents toggle on opening the page`);
          }
          const checkGutters = () => {
            const article = doc.querySelector(".study-article").getBoundingClientRect();
            assert(Math.abs(article.left - 8) <= 0.5 && Math.abs(doc.documentElement.clientWidth - article.right - 8) <= 0.5,
              `${name}: the reading column does not have equal 8px gutters`);
          };
          checkGutters();
          const initialScroll = win.scrollY;
          win.scrollTo({ top: initialScroll + 200, behavior: "instant" });
          assert(Math.abs(toggle.getBoundingClientRect().top - tab.top) <= 0.5,
            `${name}: the arrow does not stay fixed while reading`);
          win.scrollTo({ top: initialScroll, behavior: "instant" });
          assert(colorChannels(win.getComputedStyle(toggle).backgroundColor).join()
            === colorChannels(win.getComputedStyle(doc.documentElement).getPropertyValue("--primary-bg").trim()).join(),
          `${name}: the collapsed tab does not use the primary button color`);
          const sameTapTarget = () => {
            const box = toggle.getBoundingClientRect();
            return ["left", "right", "top", "bottom"].every((edge) => Math.abs(box[edge] - tab[edge]) <= 0.5)
              && toggle.contains(doc.elementFromPoint(tab.left + tab.width / 2, tab.top + tab.height / 2));
          };
          toggle.click();
          const start = panel.getBoundingClientRect().right;
          assert(win.matchMedia("(prefers-reduced-motion: reduce)").matches ? Math.abs(start - tab.right) <= 0.5 : start > tab.right + 1,
            `${name}: the drawer should slide from the right unless reduced motion is enabled`);
          assert(sameTapTarget(), `${name}: the toggle moves or is covered as the drawer starts opening`);
          await until(() => !panel.getAnimations().length, `${name}: the drawer slide did not finish`);
          checkGutters();
          assert(panel.checkVisibility() && toggle.getAttribute("aria-expanded") === "true"
            && toggle.getAttribute("aria-label") === "Hide page tools"
            && toggle.querySelector('svg path[d="m6 6 12 12M18 6 6 18"]'),
          `${name}: the open drawer does not show the close icon`);
          const buttons = shown();
          assert(buttons.map((button) => button.textContent.trim()).every((text, index) => text.startsWith(actions[index]))
            && buttons.length === actions.length, `${name}: the drawer does not list ${actions.join(", ")}`);
          assert(buttons.every((button) => button.getBoundingClientRect().height >= 44 && button.getBoundingClientRect().right <= width + 0.5)
            && panel.querySelector(".reading-current").checkVisibility()
            && panel.querySelector(".reading-current").textContent.trim(),
          `${name}: drawer actions are not touch-sized or the current section is missing`);
          const panelBox = panel.getBoundingClientRect();
          assert(inside(panelBox) && sameTapTarget() && Math.abs(panelBox.right - tab.right) <= 0.5
            && Math.abs(tab.top - panelBox.top) <= 1.5 && doc.documentElement.scrollWidth <= width,
          `${name}: the drawer shifted from the right edge or the close toggle is no longer in the same spot`);
          const topBox = panel.querySelector("[data-reading-top]").getBoundingClientRect();
          const bottomBox = panel.querySelector("[data-reading-bottom]").getBoundingClientRect();
          const previous = buttons.slice(0, -2).at(-1).getBoundingClientRect();
          const first = buttons[0].getBoundingClientRect();
          const label = panel.querySelector(".reading-current").getBoundingClientRect();
          const leftInset = first.left - panelBox.left, rightInset = panelBox.right - first.right;
          assert(leftInset >= 12 && Math.abs(leftInset - rightInset) <= 0.5
            && label.right <= tab.left && label.top < tab.bottom && first.top >= tab.bottom
            && first.top - label.bottom >= 16 && topBox.top - previous.bottom >= 8 && bottomBox.left - topBox.right >= 8,
          `${name}: drawer title and actions are crowded`);
          assert(Math.abs(topBox.top - bottomBox.top) <= 1 && topBox.right <= bottomBox.left + 1 && topBox.top >= previous.bottom - 1,
            `${name}: Top and Bottom are not side by side at the end of the drawer`);
          doc.elementFromPoint(tab.left + tab.width / 2, tab.top + tab.height / 2).closest("button").click();
          assert(!panel.checkVisibility() && sameTapTarget() && toggle.getAttribute("aria-expanded") === "false",
            `${name}: tapping the same spot does not close the drawer`);
          toggle.click();
          panel.querySelector(".bookmark-current").focus();
          doc.activeElement.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          assert(!panel.checkVisibility() && doc.activeElement === toggle && toggle.getAttribute("aria-expanded") === "false",
            `${name}: Escape does not close the drawer and return focus to its toggle`);
          toggle.click();
          panel.querySelector(".bookmark-current").click();
          await until(() => panel.querySelector(".bookmark-current").getAttribute("aria-pressed") === "true",
            `${name}: Bookmark in the drawer does not bookmark the section`);
                      assert(panel.checkVisibility(), `${name}: Bookmark closes the drawer before the learner can see it was saved`);
          const jumps = [...doc.querySelectorAll("[data-contents-target]")]
            .filter((item) => doc.getElementById(item.dataset.contentsTarget)?.checkVisibility()).slice(0, 6);
          assert(jumps.length > 2, `${name}: the page has too few Contents targets to check section jumps`);
          for (const item of jumps) {
            const label = item.querySelector(".contents-entry-label").textContent.trim();
            doc.getElementById(item.dataset.contentsTarget).scrollIntoView({ behavior: "instant", block: "start" });
            await until(() => panel.querySelector(".reading-current").textContent.trim() === label,
              `${name}: jumping to "${label}" leaves the previous section marked as current`);
          }
          win.scrollTo({ top: 900, behavior: "instant" });
          await tick();
          panel.querySelector("[data-reading-top]").click();
          await until(() => win.scrollY === 0, `${name}: Top in the drawer does not return to the top`);
          assert(!panel.checkVisibility() && doc.activeElement === toggle,
            `${name}: Top leaves the drawer covering the page instead of returning focus to its arrow`);
          toggle.click();
          panel.querySelector("[data-reading-bottom]").click();
          const maxScroll = () => doc.documentElement.scrollHeight - win.innerHeight;
          await until(() => win.scrollY >= maxScroll() - 2 && win.scrollY > 0, `${name}: Bottom in the drawer does not reach the end of the page`);
          assert(!panel.checkVisibility() && doc.activeElement === toggle,
            `${name}: Bottom leaves the drawer covering the page instead of returning focus to its arrow`);
          win.scrollTo({ top: 0, behavior: "instant" });
          if (kind === "lesson") {
            toggle.click();
            const highlights = panel.querySelector("[data-highlight-review]");
            highlights.click();
            const review = doc.querySelector(".personal-dialog");
            assert(review.open, `${name}: Highlights in the drawer does not open the review dialog`);
            review.close();
            await until(() => doc.activeElement === highlights && panel.checkVisibility(),
              `${name}: closing the review dialog loses focus from the Highlights action`);
          }
          assert(win.__errors.length === 0, `${name}: the drawer caused browser errors: ${win.__errors.join("; ")}`);
        } finally { frame.remove(); }
      }
      for (const width of [700, 1280]) {
        const frame = await mount(html, { width, height: 800 });
        try {
          const doc = frame.contentDocument, win = frame.contentWindow;
          const tools = doc.querySelector(".reading-tools");
          const toggle = doc.querySelector(".reading-dock-toggle");
          const wideButtons = [...tools.querySelectorAll(".reading-actions button")].filter((button) => button.checkVisibility());
          assert(!toggle.checkVisibility() && win.getComputedStyle(tools).position === "sticky"
            && tools.querySelector(".reading-current").checkVisibility()
            && wideButtons.length === actions.length
            && wideButtons.every((button, index) => button.textContent.trim().startsWith(actions[index])),
          `${kind} at ${width}px: wide screens must keep the sticky toolbar without the drawer arrow`);
        } finally { frame.remove(); }
      }
    }
    const blocked = await mount(pages[0][1], { width: 390, height: 844, storage: "read-denied" });
    try {
      const doc = blocked.contentDocument;
      assert(!doc.querySelector(".reading-dock-panel").checkVisibility() && doc.querySelector(".learning-issue").checkVisibility(),
        "A completion-storage failure is hidden while the phone drawer is collapsed");
    } finally { blocked.remove(); }
  }
  await checkReadingDock();

  async function checkTextSize() {
    const headerFrame = await mount(await load("02-study-guide.html"), { width: 2229, height: 640 });
    try {
      const doc = headerFrame.contentDocument, win = headerFrame.contentWindow;
      const inner = doc.querySelector(".header-inner");
      const textSettings = doc.querySelector("#text-size-settings");
      const menu = doc.querySelector(".site-menu-toggle");
      const menuIcon = menu.querySelector(".action-icon");
      const menuGlyph = menuIcon.innerHTML;
      const settle = () => new Promise((resolve) => win.requestAnimationFrame(() =>
        win.requestAnimationFrame(() => win.requestAnimationFrame(resolve))));
      for (const width of [2229, 1920, 1440, 1280, 1279, 1024, 768, 700, 699, 390, 375, 320]) {
        headerFrame.style.width = `${width}px`;
        for (const size of [100, 112.5, 125, 137.5, 150, 87.5]) {
          win.__store.set(textSizeKey, String(size));
          win.dispatchEvent(new win.StorageEvent("storage", { key: textSizeKey }));
          await settle();
          let closedMenuBackground;
          for (const open of [false, true]) {
            if ((menu.getAttribute("aria-expanded") === "true") !== open) menu.click();
            await settle();
            const menuBackground = win.getComputedStyle(menu).backgroundColor;
            assert(menuIcon.checkVisibility() && menuIcon.innerHTML === menuGlyph
              && menu.querySelectorAll("svg").length === 1,
            `${width}px/${size}%: More changes or hides its icon`);
            if (!open) closedMenuBackground = menuBackground;
            else assert(menuBackground !== closedMenuBackground,
              `${width}px/${size}%: open More does not look different from closed More`);
            const header = doc.querySelector(".site-header");
            header.scrollTop = 0;
            const exams = doc.querySelector(".menu-exams");
            assert(!inner.contains(exams) && exams.checkVisibility() === open,
              `${width}px/${size}%: Exams must be in More, not the header bar`);
            const innerBox = inner.getBoundingClientRect();
            const innerStyle = win.getComputedStyle(inner);
            assert(Math.abs(menu.getBoundingClientRect().right - innerBox.right + parseFloat(innerStyle.paddingRight)) <= 1,
              `${width}px/${size}%: header controls are not aligned to the right`);
            const controls = [...inner.querySelectorAll(":scope > .brand, :scope > a, :scope > button")]
              .filter((element) => element.checkVisibility());
            const rows = new Map();
            for (const control of controls) {
              const box = control.getBoundingClientRect();
              const row = Math.round(box.top + box.height / 2);
              rows.set(row, (rows.get(row) || 0) + 1);
              assert(box.width >= 44 && box.height >= 44 && box.left >= 0 && box.right <= width,
                `${width}px/${size}%: clipped or undersized header control ${control.className || control.tagName} (${Math.round(box.left)}-${Math.round(box.right)} x ${Math.round(box.width)}w ${Math.round(box.height)}h)`);
            }
            assert(rows.size <= 2 && [...rows.values()].every((count) => count >= 2),
              `${width}px/${size}%: header wraps an isolated control onto another row`);
            if (open) {
              const panelBox = textSettings.querySelector(".text-size-controls").getBoundingClientRect();
              const quickBox = doc.querySelector(".quick-access-rows").getBoundingClientRect();
              const stepper = textSettings.querySelector(".text-size-stepper").getBoundingClientRect();
              assert(Math.abs(panelBox.left - quickBox.left) <= 1 && Math.abs(panelBox.right - quickBox.right) <= 1
                && stepper.left >= panelBox.left && stepper.right <= panelBox.right
                && textSettings.compareDocumentPosition(doc.querySelector("#topic-menu"))
                  & win.Node.DOCUMENT_POSITION_PRECEDING,
              `${width}px/${size}%: Settings is misaligned or its stepper overflows`);
              assert(textSettings.checkVisibility() && !textSettings.querySelector("[data-text-reset]").hidden,
                `${width}px/${size}%: reading settings are inaccessible`);
              assert(textSettings.querySelector(".text-size-controls > span").textContent.includes("Text size")
                && textSettings.querySelector(".text-size-controls > span svg").checkVisibility()
                && doc.querySelector(".topic-menu-title svg").checkVisibility(),
              `${width}px/${size}%: Text size or Study topics is missing its menu icon`);
              assert(doc.querySelector(".site-nav a").checkVisibility(),
                `${width}px/${size}%: compact navigation loses the Labs destination`);
            }
            assert(doc.documentElement.scrollWidth <= width,
              `${width}px/${size}%: header causes horizontal page scrolling`);
          }
        }
      }
      if (menu.getAttribute("aria-expanded") === "true") menu.click();
      headerFrame.style.width = "320px";
      win.__store.set(textSizeKey, "150");
      win.dispatchEvent(new win.StorageEvent("storage", { key: textSizeKey }));
      doc.documentElement.style.setProperty("--base-font-size", "109.375%");
      const badge = doc.querySelector(".saved-count");
      badge.hidden = false;
      badge.textContent = "999";
      await settle();
      const bounds = [...inner.querySelectorAll(":scope > .brand, :scope > a, :scope > button")]
        .filter((element) => element.checkVisibility())
        .map((element) => element.getBoundingClientRect());
      assert(parseFloat(win.getComputedStyle(doc.documentElement).fontSize) === 26.25
        && doc.documentElement.scrollWidth <= 320 && inner.scrollWidth <= inner.clientWidth
        && bounds.every((box) => box.width >= 44 && box.height >= 44
          && bounds.every((other) => box === other || box.right <= other.left + 1
            || other.right <= box.left + 1 || box.bottom <= other.top + 1 || other.bottom <= box.top + 1)),
      "A larger browser font default clips header controls or shrinks the chosen text size");
      menu.click();
      const saved = doc.querySelector(".study-library-toggle");
      assert(badge.checkVisibility() && saved.getBoundingClientRect().height >= 44
        && saved.getBoundingClientRect().right <= 320, "The Saved count or button does not fit in More at enlarged text");
      assert(win.__errors.length === 0, `Header resizing caused a browser error: ${win.__errors.join("; ")}`);
    } finally { headerFrame.remove(); }
    const html = await load("guide-11-azure-container-registry-and-acr-tasks-c1-c2.html");
    const probed = html.replace(/(<script\b[^>]*src="assets\/text-size\.js[^"]*"[^>]*><\/script>)/,
      '$1<script>window.__textSizeBeforeStyles = document.documentElement.style.getPropertyValue("--text-size-scale");</script>');
    assert(probed !== html, "Early text-size restoration script is missing");
    const retained = [[themeKey, "dark"], [learningKey, '{"schema":1,"completed":[],"lastLesson":null,"highlights":true}'],
      ["ai200.practice.v1:untouched", "existing attempt"]];
    const frame = await mount(probed, { width: 320, seeds: retained });
    try {
      const doc = frame.contentDocument, win = frame.contentWindow;
      const menu = doc.querySelector(".site-menu-toggle");
      const settings = doc.querySelector("#reading-settings");
      const textSettings = doc.querySelector("#text-size-settings");
      const smaller = textSettings.querySelector("[data-text-smaller]");
      const larger = textSettings.querySelector("[data-text-larger]");
      const reset = textSettings.querySelector("[data-text-reset]");
      const current = textSettings.querySelector("[data-text-size-value]");
      const baseline = parseFloat(win.getComputedStyle(doc.documentElement).fontSize);
      assert(baseline === 14, "Default mobile root must be 14px");
      const savedStudyData = retained.map(([key]) => [key, win.__store.get(key)]);
      assert(!settings.checkVisibility() && textSettings.hidden && reset.disabled && current.value === "100%", "Default text-size controls are incorrect");
      menu.click();
      assert(settings.checkVisibility() && textSettings.checkVisibility(), "More options does not expose text-size settings");
      smaller.click();
      assert(smaller.disabled && current.value === "87.5%"
        && parseFloat(win.getComputedStyle(doc.documentElement).fontSize) === baseline * .875,
      "Smaller text does not respect the lower limit");
      const profile = doc.querySelector(".header-inner > .profile-button");
      assert(profile?.matches("[data-sync-account][aria-haspopup='dialog'][aria-label]")
        && profile.nextElementSibling === menu && menu === doc.querySelector(".header-inner").lastElementChild,
      "The profile button is missing, mislabelled, or not directly before the menu button that ends the header");
      for (const element of doc.querySelectorAll(".brand, .menu-exams, .theme-toggle, .site-menu-toggle, .profile-button, .text-size-actions button")) {
        if (element === profile && !element.checkVisibility()) continue;
        const bounds = element.getBoundingClientRect();
        assert(bounds.height >= 44 && bounds.width >= 44, "Reduced text makes a control smaller than its touch target");
      }
      larger.focus();
      larger.click();
      assert(current.value === "100%" && doc.activeElement === larger, "Text-size adjustment loses keyboard focus");
      for (let step = 0; step < 4; step++) {
        larger.click();
        assert(current.value === `${112.5 + step * 12.5}%`
          && doc.documentElement.scrollWidth <= 320, "Text-size steps overflow or report the wrong size");
      }
      assert(larger.disabled && current.value === "150%" && win.__store.get(textSizeKey) === "150",
        "Larger text does not stop at the 150% upper limit");
      reset.click();
      assert(doc.documentElement.style.getPropertyValue("--text-size-scale") === "" && current.value === "100%" && reset.disabled
        && parseFloat(win.getComputedStyle(doc.documentElement).fontSize) === 14,
      "Reset should restore the responsive mobile default");
      assert(savedStudyData.every(([key, value]) => win.__store.get(key) === value), "Text size changed unrelated study data");
      win.__store.set(textSizeKey, "125");
      win.dispatchEvent(new win.StorageEvent("storage", { key: textSizeKey }));
      assert(current.value === "125%" && parseFloat(win.getComputedStyle(doc.documentElement).fontSize) === 17.5,
        "Text size does not synchronize across tabs or scale the mobile default");
      win.__store.set(textSizeKey, "150");
      win.dispatchEvent(new win.PageTransitionEvent("pageshow", { persisted: true }));
      assert(current.value === "150%", "Cached pages do not restore text size");
      win.__store.delete(textSizeKey);
      win.dispatchEvent(new win.StorageEvent("storage", { key: null }));
      assert(current.value === "100%" && doc.documentElement.style.getPropertyValue("--text-size-scale") === ""
        && parseFloat(win.getComputedStyle(doc.documentElement).fontSize) === 14,
      "Clearing preferences does not restore default text size");
      win.__storageMode = "write-denied";
      larger.click();
      assert(current.value === "112.5%" && !win.__store.has(textSizeKey)
        && textSettings.querySelector('[role="alert"]').checkVisibility(), "Failed text-size saving is silent or prevents a page-only change");
      win.__storageMode = "ok";
      reset.click();
      assert(textSettings.querySelector('[role="alert"]').hidden, "Successful text-size saving leaves a stale warning");
      doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      assert(!settings.checkVisibility() && textSettings.hidden && doc.activeElement === menu, "Escape does not close reading settings and restore focus");
    } finally { frame.remove(); }
    const responsive = await mount(probed, { width: 699 });
    try {
      const doc = responsive.contentDocument;
      const current = doc.querySelector("[data-text-size-value]");
      for (const [width, base] of [[699, 14], [700, 16], [1280, 16], [390, 14]]) {
        responsive.style.width = `${width}px`;
        assert(parseFloat(responsive.contentWindow.getComputedStyle(doc.documentElement).fontSize) === base
          && current.value === "100%", "Responsive root defaults do not switch at the mobile breakpoint");
        doc.querySelector("[data-text-larger]").click();
        assert(parseFloat(responsive.contentWindow.getComputedStyle(doc.documentElement).fontSize) === base * 1.125,
          "Text-size controls override rather than scale the responsive default");
        doc.querySelector("[data-text-reset]").click();
      }
      doc.querySelector("[data-text-larger]").click();
      responsive.style.width = "700px";
      assert(parseFloat(responsive.contentWindow.getComputedStyle(doc.documentElement).fontSize) === 18
        && current.value === "112.5%", "Resizing loses the chosen scale or retains the mobile base");
    } finally { responsive.remove(); }
    for (const width of [320, 390, 699, 700, 768, 900, 1024, 1280, 1440]) {
      const restored = await mount(probed, { width, height: 640, seed: [textSizeKey, "150"] });
      try {
        const doc = restored.contentDocument;
        const brand = doc.querySelector(".brand");
        const cloud = brand.querySelector(":scope > svg[aria-hidden='true']");
        const home = brand.querySelector(".header-home-icon");
        const theme = doc.querySelector(".theme-toggle");
        const cloudBox = cloud.getBoundingClientRect(), homeBox = home.getBoundingClientRect();
        const themeBox = theme.getBoundingClientRect(), style = restored.contentWindow.getComputedStyle.bind(restored.contentWindow);
        assert(cloud.checkVisibility() && cloud.querySelector('path[fill="currentColor"]')
          && home.checkVisibility() && homeBox.width >= 44 && homeBox.height >= 44
          && cloudBox.right <= homeBox.left && homeBox.right <= themeBox.left
          && themeBox.left - homeBox.right <= parseFloat(style(brand.parentElement).columnGap) + 1
          && style(home).borderRadius === style(theme).borderRadius && style(home).backgroundColor === style(theme).backgroundColor
          && brand.matches('a[href="02-study-guide.html"][aria-label="Home"]')
          && brand.tabIndex === 0 && brand.textContent === "",
        "The cloud and styled Home icon must link to the Guide, with Home next to the theme control");
        assert(restored.contentWindow.__textSizeBeforeStyles === "1.5"
          && doc.querySelector("[data-text-size-value]").value === "150%"
          && parseFloat(restored.contentWindow.getComputedStyle(doc.documentElement).fontSize) === (width < 700 ? 21 : 24),
        "Saved text size is not restored before layout or ignores the responsive base");
        const bounds = [...doc.querySelectorAll(".header-inner > .brand, .header-inner > a, .header-inner > button, .site-nav a")]
          .filter((element) => element.checkVisibility()).map((element) => element.getBoundingClientRect());
        assert(bounds.every((box) => box.width >= 44 && box.height >= 44
          && box.left >= 0 && box.right <= width
          && bounds.every((other) => box === other || box.right <= other.left + 1
            || other.right <= box.left + 1 || box.bottom <= other.top + 1 || other.bottom <= box.top + 1)),
        "Enlarged text collapses or overlaps header controls");
        assert(!doc.querySelector(".site-nav a").checkVisibility(), "Labs is visible with More closed");
        const menu = doc.querySelector(".site-menu-toggle");
        const savedButton = doc.querySelector(".study-library-toggle");
        assert(menu.checkVisibility(), "Text settings are inaccessible at this viewport");
        assert(!savedButton.checkVisibility(), "Saved appears in the closed header");
        menu.click();
        assert(doc.querySelector("#reading-settings").checkVisibility()
          && doc.querySelector("#text-size-settings").checkVisibility()
          && doc.documentElement.scrollWidth <= width,
          "Text settings overflow or cannot open on desktop/mobile");
        assert(savedButton.checkVisibility() && savedButton.getBoundingClientRect().height >= 44,
          "Saved is not accessible under More");
        {
          const labs = doc.querySelector(".site-nav a").getBoundingClientRect();
          const saved = savedButton.getBoundingClientRect();
          assert(Math.abs(labs.left - saved.left) <= 1 && Math.abs(labs.right - saved.right) <= 1,
            `Labs and Saved do not align in the compact More panel at ${width}px (Labs ${Math.round(labs.left)}-${Math.round(labs.right)}, Saved ${Math.round(saved.left)}-${Math.round(saved.right)})`);
        }
        const reset = doc.querySelector("[data-text-reset]");
        reset.focus();
        assert(reset.getBoundingClientRect().bottom <= 641 && reset.getBoundingClientRect().top >= 0,
          "Enlarged settings cannot scroll the reset control into view");
        savedButton.focus();
        assert(doc.activeElement === savedButton, "Saved cannot receive keyboard focus from More");
        savedButton.click();
        const dialog = doc.querySelector(".study-saved-dialog");
        assert(dialog.open && !savedButton.checkVisibility(), "Opening Saved does not close More");
        assertCenteredDialog(dialog);
        const closed = new Promise((resolve) => dialog.addEventListener("close", resolve, { once: true }));
        dialog.querySelector('[data-reading-action="close"]').click();
        await closed;
        assert(doc.activeElement === menu && !dialog.open, "Closing Saved does not restore focus to More");
      } finally { restored.remove(); }
    }
    for (const saved of ["broken", "200", "999"]) {
      const invalid = await mount(probed, { width: 320, seed: [textSizeKey, saved] });
      try {
        const doc = invalid.contentDocument;
        doc.querySelector(".site-menu-toggle").click();
        assert(doc.querySelector("[data-text-size-issue]").checkVisibility()
          && invalid.contentWindow.__store.get(textSizeKey) === saved, "Invalid text size is silently overwritten");
        doc.querySelector("[data-text-reset]").click();
        assert(invalid.contentWindow.__store.get(textSizeKey) === "100"
          && doc.querySelector("[data-text-size-issue]").hidden, "Reset cannot recover an invalid text-size preference");
      } finally { invalid.remove(); }
    }
  }
  await checkReadingLayout();
  await checkTextSize();

  async function checkTopicMenu() {
    const guide = await load("02-study-guide.html");
    const lessons = JSON.parse(new DOMParser().parseFromString(guide, "text/html").querySelector("#guide-learning-data").textContent).lessons;
    assert(lessons.length === 36, "The guide no longer has 36 lessons for the topic menu to list");
    const target = lessons[lessons.length - 3];
    const html = await load(target.path);
    const settle = (win) => new Promise((resolve) => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve)));
    for (const [width, height, size] of [[390, 640, null], [768, 800, null], [1440, 900, null], [320, 568, "150"], [1440, 640, "150"]]) {
      const label = `${width}px${size ? `/${size}%` : ""}`;
      const frame = await mount(html, { width, height, ...(size ? { seed: [textSizeKey, size] } : {}) });
      try {
        const doc = frame.contentDocument, win = frame.contentWindow;
        const menu = doc.querySelector(".site-menu-toggle"), topics = doc.querySelector("#topic-menu");
        const header = doc.querySelector(".site-header"), inner = doc.querySelector(".header-inner");
        await settle(win);
        const controls = [...inner.querySelectorAll(":scope > .brand, :scope > a, :scope > button")].filter((element) => element.checkVisibility());
        const menuBox = menu.getBoundingClientRect();
        assert(menu === inner.lastElementChild && controls.every((control) => control === menu
          || Math.abs(control.getBoundingClientRect().top - menuBox.top) > 4 || control.getBoundingClientRect().right <= menuBox.left + 1),
        `${label}: the menu button is not the rightmost header control`);
        assert(menu.getAttribute("aria-controls").split(" ").includes("topic-menu")
          && menu.getAttribute("aria-expanded") === "false" && topics.hidden && !topics.checkVisibility(),
        `${label}: the topic list is exposed while the menu is closed`);
        const pageBehind = doc.querySelector(".layout");
        win.scrollTo({ top: 300, behavior: "instant" });
        await settle(win);
        const scrollBefore = win.scrollY, layoutTopBefore = pageBehind.getBoundingClientRect().top;
        assert(scrollBefore > 0, `${label}: the page could not be scrolled to test the background lock`);
        const progress = doc.querySelector(".page-scroll-progress");
        assert(progress?.checkVisibility(), `${label}: reading progress is missing before opening More`);
        menu.click();
        await settle(win);
        const menuTopWhenOpen = menu.getBoundingClientRect().top;
        assert(topics.checkVisibility() && header.dataset.menuOpen === "true", `${label}: the menu does not show the topics`);
        assert(!progress.checkVisibility(), `${label}: reading progress overlaps the open More menu`);
        const rootLocked = win.getComputedStyle(doc.documentElement).overflowY === "hidden";
        const openBox = header.getBoundingClientRect();
        assert(Math.abs(openBox.height - win.innerHeight) <= 1 && openBox.top === 0 && rootLocked && pageBehind.inert
          && win.scrollY === scrollBefore && Math.abs(pageBehind.getBoundingClientRect().top - layoutTopBefore) <= 1,
        `${label}: More must fill the screen and lock the page behind it without shifting it`);
        const links = [...topics.querySelectorAll("a")];
        assert(JSON.stringify(links.map((link) => link.getAttribute("href"))) === JSON.stringify(lessons.map((lesson) => lesson.path))
          && topics.querySelectorAll(".topic-group").length === 5,
        `${label}: the menu does not list every lesson in five chapters`);
        const marked = links.filter((link) => link.hasAttribute("aria-current"));
        assert(marked.length === 1 && marked[0].getAttribute("href") === target.path && marked[0].getAttribute("aria-current") === "true",
          `${label}: the menu does not mark only the current lesson`);
        const groups = [...topics.querySelectorAll(".topic-details")];
        const currentGroup = marked[0].closest(".topic-details");
        const settings = doc.querySelector("#reading-settings");
        const textSettings = doc.querySelector("#text-size-settings");
        assert(groups.length === 5 && groups.filter((group) => group.open).length === 1 && currentGroup.open
          && groups.every((group) => {
            const title = group.querySelector("summary");
            return title.checkVisibility() && title.getBoundingClientRect().height >= 44 && title.getBoundingClientRect().right <= width;
          }) && links.every((link) => link.checkVisibility() === currentGroup.contains(link)),
        `${label}: only the current chapter should be expanded, with every chapter heading visible and the others' lessons hidden`);
        const settingsBox = settings.getBoundingClientRect(), topicsBox = topics.getBoundingClientRect();
        assert(settings.checkVisibility() && settings.querySelector(".study-library-toggle").checkVisibility()
          && textSettings.checkVisibility() && textSettings.querySelector("[data-text-size-controls]").checkVisibility()
          && settings.compareDocumentPosition(topics) & win.Node.DOCUMENT_POSITION_FOLLOWING
          && settingsBox.bottom <= topicsBox.top + 1
          && topics.compareDocumentPosition(textSettings) & win.Node.DOCUMENT_POSITION_FOLLOWING
          && doc.querySelector(".site-nav").closest("#quick-access")?.contains(settings)
          && doc.querySelector(".site-nav").nextElementSibling.id === "exam-navigation"
          && doc.querySelector(".site-nav").compareDocumentPosition(settings) & win.Node.DOCUMENT_POSITION_FOLLOWING,
        `${label}: Labs, Exam Center, and Saved must precede study topics, with Text size last`);
        const labs = doc.querySelector(".site-nav a"), saved = settings.querySelector(".study-library-toggle");
        const rowStyle = (element) => win.getComputedStyle(element);
        const currentLink = currentGroup.querySelector("a[aria-current]");
        const chapter = currentGroup.querySelector("summary");
        assert([...header.querySelectorAll(".menu-section-title")].map((title) => title.textContent.trim()).join("|")
          === "Quick access|Study topics|Settings"
          && rowStyle(labs).color === rowStyle(saved).color && rowStyle(labs).textDecorationLine === "none"
          && chapter.querySelector(".topic-number")
          && rowStyle(chapter).backgroundColor !== rowStyle(currentLink).backgroundColor
          && rowStyle(currentLink).textDecorationLine === "none"
          && currentLink.querySelector(".topic-status-badge")?.textContent === "Current",
        `${label}: menu groups, chapter styling, and the current lesson should be visually distinct`);
        const headerBox = header.getBoundingClientRect(), rowBottom = inner.getBoundingClientRect().bottom;
        const visibleLinks = links.filter((link) => currentGroup.contains(link));
        assert(visibleLinks.every((link) => {
          const box = link.getBoundingClientRect();
          return link.checkVisibility() && link.tabIndex === 0 && box.height >= 44 && box.left >= 0 && box.right <= width;
        }) && doc.documentElement.scrollWidth <= width && inner.scrollWidth <= inner.clientWidth,
        `${label}: topic links are hidden, too small, or overflow the page`);
        const markedBox = marked[0].getBoundingClientRect();
        assert(markedBox.top >= rowBottom - 1 && markedBox.bottom <= headerBox.bottom + 1,
          `${label}: the current topic is hidden behind the menu button or below the visible menu`);
        const closedGroup = groups.find((group) => !group.open);
        const closedTitle = closedGroup.querySelector("summary");
        closedTitle.focus();
        assert(doc.activeElement === closedTitle, `${label}: a chapter heading cannot receive keyboard focus`);
        closedTitle.click();
        assert(closedGroup.open && [...closedGroup.querySelectorAll("a")].every((link) => link.checkVisibility()),
          `${label}: a chapter heading does not expand its lessons`);
        closedTitle.click();
        assert(!closedGroup.open && [...closedGroup.querySelectorAll("a")].every((link) => !link.checkVisibility()),
          `${label}: a chapter heading does not collapse its lessons`);
        for (const group of groups) group.open = true;
        {
          const tops = () => [labs, saved, inner].map((element) => element.getBoundingClientRect().top);
          header.scrollTop = 0;
          const [labsTop, savedTop, barTop] = tops();
          header.scrollTop = 80;
          const [labsNow, savedNow, barNow] = tops();
          assert(header.scrollTop > 0 && labsTop - labsNow > 0 && Math.abs((labsTop - labsNow) - (savedTop - savedNow)) <= 1 && barNow === barTop,
            `${label}: Labs must scroll with Saved and Text size while only the header bar stays pinned`);
          header.scrollTop = 0;
        }
        for (const link of [links.at(-1), links[0]]) {
          link.focus();
          const box = link.getBoundingClientRect(), expandedBox = header.getBoundingClientRect();
          assert(doc.activeElement === link && box.top >= inner.getBoundingClientRect().bottom - 1 && box.bottom <= expandedBox.bottom + 1,
            `${label}: a focused topic cannot receive focus or is hidden by the menu row`);
        }
        const menuTopAfterScroll = menu.getBoundingClientRect().top;
        assert(Math.abs(menuTopAfterScroll - menuTopWhenOpen) <= 1,
          `${label}: the menu button leaves the header when the topic list scrolls (${menuTopWhenOpen} -> ${menuTopAfterScroll})`);
        await settle(win);
        assert(win.scrollY === scrollBefore, `${label}: moving focus inside the open menu scrolled the page behind it`);
        doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        assert(!topics.checkVisibility() && menu.getAttribute("aria-expanded") === "false" && doc.activeElement === menu,
          `${label}: Escape does not close the topics and restore focus to the menu`);
        assert(progress.checkVisibility(), `${label}: reading progress does not return when More closes`);
        await settle(win);
        assert(!pageBehind.inert && win.getComputedStyle(doc.documentElement).overflowY !== "hidden" && win.scrollY === scrollBefore,
          `${label}: closing the menu does not release the page behind it where it was`);
        menu.click();
        assert(groups.filter((group) => group.open).length === 1 && currentGroup.open,
          `${label}: reopening the menu does not collapse every chapter except the current one`);
        const other = currentGroup.querySelector("a:not([aria-current])");
        other.addEventListener("click", (event) => event.preventDefault());
        other.click();
        assert(menu.getAttribute("aria-expanded") === "false" && !topics.checkVisibility(),
          `${label}: choosing a topic leaves the menu open`);
        assert(win.__errors.length === 0, `${label}: the menu caused a browser error: ${win.__errors.join("; ")}`);
      } finally { frame.remove(); }
    }
    const hub = await mount(guide, { width: 390, height: 640 });
    try {
      const doc = hub.contentDocument;
      doc.querySelector(".site-menu-toggle").click();
      assert(doc.querySelectorAll("#topic-menu a").length === 36 && !doc.querySelector("#topic-menu [aria-current]"),
        "The guide overview should list every topic without marking one as current");
      assert(doc.querySelectorAll("#topic-menu .topic-details").length === 5 && !doc.querySelector("#topic-menu .topic-details[open]"),
        "The guide overview should list the chapters all collapsed because no lesson is being read");
      const chapterTitles = [...doc.querySelectorAll("#topic-menu .topic-group-title")].map((title) => title.textContent.trim());
      assert(chapterTitles.every((title, index) => title.startsWith(`${index + 1}. `)),
        `The menu chapters must be numbered 1 to 5 without gaps or unnumbered entries: ${chapterTitles.join(" | ")}`);
      const foundation = [...doc.querySelectorAll("#topic-menu .topic-details")][0];
      assert(foundation.querySelectorAll("a").length === 17,
        "Chapter 1 should hold both the Python lessons and the Azure foundations lesson");
      const trackChapters = [...doc.querySelectorAll(".guide-track .guide-group h3")].map((heading) => heading.textContent.trim());
      assert(trackChapters.length === 6 && trackChapters.every((title) => /^[1-5]\. /.test(title)),
        `Every chapter heading on the guide overview must carry its chapter number: ${trackChapters.join(" | ")}`);
      const cards = [...doc.querySelectorAll(".lesson-list .lesson-card")];
      assert(cards.length === 36 && cards.every((card) => {
        const [, position, total] = card.querySelector(".lesson-number").textContent.match(/^Lesson (\d+) of (\d+)$/) ?? [];
        const own = card.querySelector("strong").textContent.match(/^(?:\d\.(\d+)|P(\d+))\./);
        return position && (!own || Number(own[1] ?? own[2]) === Number(position)) && Number(position) <= Number(total);
      }), "Each lesson card must show its place in its chapter, matching the number in its own title");
      const chapterTotals = cards.map((card) => card.querySelector(".lesson-number").textContent.split(" of ")[1]);
      assert(chapterTotals.filter((total) => total === "17").length === 17,
        "Chapter 1 must count its Python and Azure foundations lessons together as 17");
    } finally { hub.remove(); }
    const wait = (condition) => new Promise((resolve) => {
      let attempts = 0;
      const timer = setInterval(() => { if (condition() || ++attempts > 40) { clearInterval(timer); resolve(); } }, 50);
    });
    const resumeSaved = JSON.stringify({
      schema: 1, bookmarks: [], lastPage: target.path,
      positions: { [target.path]: { section: target.id, label: target.title, fraction: .3, atTop: false, updatedAt: 5 } },
    });
    for (const [name, page] of [["the guide overview", guide], ["the lab workbook", await load("03-lab-workbook.html")]]) {
      const frame = await mount(page, { width: 390, height: 640, seeds: [[readingKey, resumeSaved]] });
      try {
        const doc = frame.contentDocument;
        await wait(() => doc.querySelector("#topic-menu a[data-resume]"));
        doc.querySelector(".site-menu-toggle").click();
        const resumed = [...doc.querySelectorAll("#topic-menu a[data-resume]")];
        const opened = [...doc.querySelectorAll("#topic-menu .topic-details[open]")];
        assert(resumed.length === 1 && resumed[0].getAttribute("href") === target.path && resumed[0].checkVisibility()
          && resumed[0].querySelector(".topic-resume-badge")?.textContent === "Last visited"
          && opened.length === 1 && opened[0].contains(resumed[0]),
        `On ${name}, the menu must open the chapter of the lesson last visited and mark that lesson`);
      } finally { frame.remove(); }
    }
    const lessonPage = new DOMParser().parseFromString(html, "text/html");
    assert(lessonPage.querySelector(".lesson-context").textContent.replace(/\s+/g, " ").trim()
      === "5. Secure, monitor, and troubleshoot / Lesson 4 of 6" && /^5\.4 /.test(target.title),
    "A lesson page must show its place in its chapter, matching the number in its title");
  }
  await checkTopicMenu();

  async function checkEnlargedReadingControls() {
    const html = await load("guide-11-azure-container-registry-and-acr-tasks-c1-c2.html");
    for (const [width, height] of [[320, 568], [390, 640]]) {
      for (const percent of ["125", "150"]) {
        const frame = await mount(html, { width, height, seed: [textSizeKey, percent] });
        try {
          const doc = frame.contentDocument, win = frame.contentWindow;
          const paragraphs = [...doc.querySelectorAll(".official-unit p")]
            .filter((element) => element.textContent.trim().length > 60 && element.textContent.trim().length < 350);
          const select = (element) => {
            const range = doc.createRange();
            range.selectNodeContents(element);
            win.getSelection().removeAllRanges();
            win.getSelection().addRange(range);
            doc.dispatchEvent(new win.Event("selectionchange"));
          };
          select(paragraphs[0]);
          doc.querySelector("[data-save-personal]").click();
          await tick();
          assert(doc.querySelector("[data-personal-count]").textContent === "1",
            "Reading-space regression requires a saved highlight count");
          const paragraph = paragraphs[1];
          const header = doc.querySelector(".site-header");
          doc.documentElement.style.scrollBehavior = "auto";
          win.scrollTo({ top: win.scrollY + paragraph.getBoundingClientRect().top - header.getBoundingClientRect().height - 16,
            behavior: "instant" });
          await tick();
          select(paragraph);
          const tools = doc.querySelector(".reading-tools").getBoundingClientRect();
          const save = doc.querySelector("[data-personal-selection]");
          const bar = save.getBoundingClientRect();
          const visibleTop = Math.max(0, header.getBoundingClientRect().bottom, tools.bottom);
          const lineHeight = parseFloat(win.getComputedStyle(paragraph).lineHeight);
          assert(!save.hidden && !doc.querySelector("[data-save-personal]").disabled
            && bar.top - visibleTop >= lineHeight * 4
            && paragraph.getBoundingClientRect().top >= visibleTop - 1
            && paragraph.getBoundingClientRect().top + lineHeight <= bar.top,
          `${width}px at ${percent}%: pinned controls obscure the selected passage`);
          assert(bar.left >= 0 && bar.right <= width && bar.bottom <= height
            && doc.documentElement.scrollWidth <= width, "Enlarged selection controls leave the viewport");
          doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          const drawer = () => win.getComputedStyle(doc.querySelector(".reading-dock")).position;
          assert(drawer() === "fixed", `${width}px at ${percent}%: enlarged phone text lost the reading side drawer`);
          for (const size of ["100", "87.5"]) {
            win.__store.set(textSizeKey, size);
            win.dispatchEvent(new win.StorageEvent("storage", { key: textSizeKey }));
            assert(drawer() === "fixed", "Default or reduced text lost the phone reading side drawer");
          }
          assert(win.__errors.length === 0, `Enlarged reading controls raised errors: ${win.__errors.join("; ")}`);
        } finally { frame.remove(); }
      }
    }
  }
  await checkEnlargedReadingControls();

  async function checkPrintedDiagrams() {
    let compact = 0, full = 0;
    for (const file of ["guide-46-a-reusable-troubleshooting-method.html", "03-lab-workbook.html"]) {
      const html = await load(file);
      for (const width of [640, 900]) {
        for (const percent of ["100", "150"]) {
          const frame = await mount(html, { width, seed: [textSizeKey, percent] });
          try {
            const doc = frame.contentDocument, win = frame.contentWindow;
            for (const sheet of doc.styleSheets) {
              for (const rule of sheet.cssRules) if (rule.media?.mediaText === "print") rule.media.mediaText = "all";
            }
            const fullDiagram = doc.querySelector(".study-diagram").cloneNode(true);
            fullDiagram.classList.remove("diagram-compact");
            doc.querySelector("article").append(fullDiagram);
            const images = [...doc.querySelectorAll(".study-diagram img")];
            assert(images.length > 0, `${file}: print regression has no diagrams`);
            for (const image of images) {
              revealAncestors(image);
              await image.decode();
              const viewport = image.closest(".diagram-scroll"), bounds = image.getBoundingClientRect();
              const available = viewport.getBoundingClientRect();
              assert(bounds.width > 0 && bounds.left >= available.left - 1 && bounds.right <= available.right + 1
                && viewport.scrollWidth <= viewport.clientWidth + 1
                && Math.abs(bounds.height / bounds.width - image.naturalHeight / image.naturalWidth) < .01,
              `${file}: ${width}px print at ${percent}% clips or distorts a diagram`);
              if (image.closest(".diagram-compact")) compact += 1;
              else full += 1;
            }
            assert(win.__errors.length === 0, `${file}: print diagram errors: ${win.__errors.join("; ")}`);
          } finally { frame.remove(); }
        }
      }
    }
    assert(compact > 0 && full > 0, "Print regression must cover compact and full diagrams");
  }
  await checkPrintedDiagrams();

  async function checkSourceDetails() {
    const html = await load("guide-11-azure-container-registry-and-acr-tasks-c1-c2.html");
    for (const width of [320, 390, 1280]) {
      const frame = await mount(html, { width, noScripts: true });
      try {
        const doc = frame.contentDocument;
        assert(parseFloat(frame.contentWindow.getComputedStyle(doc.documentElement).fontSize) === (width < 700 ? 14 : 16),
          "Responsive root defaults require JavaScript");
        const sources = [...doc.querySelectorAll(".official-source")];
        assert(sources.length > 0, "Source disclosure check has no official readings");
        for (const source of sources) {
          const details = source.querySelector(":scope > details.source-details");
          const summary = details?.querySelector("summary");
          const license = details?.querySelector(".source-license");
          assert(details && !details.open && summary?.tabIndex === 0 && license && !license.checkVisibility()
            && source.querySelector(".source-attribution a").checkVisibility(),
          "Source details are not collapsed by default or hide the reading's main source link");
          summary.click();
          assert(details.open && license.checkVisibility() && license.querySelector("a[href]")
            && license.textContent.includes("Source revision:") && license.textContent.includes("Display modifications:")
            && summary.getBoundingClientRect().height >= 44 && doc.documentElement.scrollWidth <= width,
          "Expanded source details lose attribution, overflow, or need JavaScript");
          summary.click();
          assert(!details.open && !license.checkVisibility(), "Source details cannot collapse again");
        }
      } finally { frame.remove(); }
    }
  }
  await checkSourceDetails();

  async function checkTypography(pageFiles) {
    let textChecks = 0, diagramChecks = 0, views = 0;
    for (const width of [320, 390, 900, 1280]) {
      for (const file of pageFiles) {
        const frame = await mount(await load(file), { width });
        try {
          const doc = frame.contentDocument, win = frame.contentWindow;
          const article = doc.querySelector("article");
          const setSize = (percent) => {
            win.__store.set(textSizeKey, String(percent));
            win.dispatchEvent(new win.StorageEvent("storage", { key: textSizeKey }));
          };
          const checkView = async (view) => {
            setSize(100);
            for (const details of article.querySelectorAll("details")) details.open = true;
            const images = [...article.querySelectorAll(".study-diagram img")];
            await Promise.all(images.map((image) => image.decode()));
            const score = article.querySelector(".score-ring > span");
            if (score) score.textContent = "100%";
            const text = [...doc.body.querySelectorAll("*")]
              .filter((element) => element instanceof win.HTMLElement && !element.matches("script, style, template")
                && [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()))
              .map((element) => {
                const style = win.getComputedStyle(element);
                return { element, font: parseFloat(style.fontSize), leading: parseFloat(style.lineHeight), weight: style.fontWeight };
              });
            const base = width < 700 ? 14 : 16;
            for (const percent of [87.5, 100, 112.5, 125, 137.5, 150]) {
              setSize(percent);
              const scale = percent / 100;
              const context = `${file}: ${view}, ${width}px, ${percent}%`;
              assert(Math.abs(parseFloat(win.getComputedStyle(doc.documentElement).fontSize) - base * scale) < .01,
                `${context}: root ignores the responsive base`);
              for (const item of text) {
                const style = win.getComputedStyle(item.element);
                assert(Math.abs(parseFloat(style.fontSize) - item.font * scale) < .08
                  && style.fontWeight === item.weight
                  && (!Number.isFinite(item.leading) || Math.abs(parseFloat(style.lineHeight) - item.leading * scale) < .12),
                `${context}: inconsistent type hierarchy at ${item.element.tagName}.${item.element.className}`);
                textChecks += 1;
              }
              for (const image of images) {
                const viewport = image.closest(".diagram-scroll");
                const expected = image.closest(".diagram-compact")
                  ? Math.min(viewport.clientWidth, 640) * scale : Math.max(viewport.clientWidth, 680) * scale;
                assert(Math.abs(image.getBoundingClientRect().width - expected) <= 1
                  && viewport.getBoundingClientRect().width <= width
                  && Math.abs(image.getBoundingClientRect().height / image.getBoundingClientRect().width
                    - image.naturalHeight / image.naturalWidth) < .01,
                `${context}: diagram text does not scale with its layout`);
                diagramChecks += 1;
              }
              if (score) {
                const range = doc.createRange();
                range.selectNodeContents(score);
                const label = range.getBoundingClientRect(), circle = score.getBoundingClientRect();
                assert(label.left >= circle.left - 1 && label.right <= circle.right + 1
                  && label.top >= circle.top - 1 && label.bottom <= circle.bottom + 1,
                `${context}: enlarged score is clipped by its circle`);
              }
              assert(doc.documentElement.scrollWidth <= width, `${context}: enlarged content widens the page`);
            }
            assert(win.__errors.length === 0, `${file}: typography errors: ${win.__errors.join("; ")}`);
            views += 1;
          };
          await checkView("reading or start");
          if (article.dataset.examView === "start") {
            article.querySelector('[data-action="new"]').click();
            await checkView("question");
            for (const action of ["review", "confirm", "submit"]) article.querySelector(`[data-action="${action}"]`).click();
            assert(article.dataset.examView === "results", "Typography check did not reach exam results");
            await checkView("results");
          }
        } finally { frame.remove(); }
      }
    }
    return { pages: pageFiles.length, views, sizes: 10, textChecks, diagramChecks };
  }

  async function checkImages(root) {
    for (const image of root.querySelectorAll(".official-unit img")) {
      await image.decode();
      assert(image.naturalWidth > 0, `Official reading image did not load: ${image.getAttribute("src")}`);
    }
    for (const image of root.querySelectorAll(".study-diagram img")) {
      await image.decode();
      assert(image.naturalWidth > 0, `Diagram did not load: ${image.getAttribute("src")}`);
      diagrams.add(image.getAttribute("src"));
      if (image.closest(".diagram-compact")) {
        const restore = revealAncestors(image);
        try {
          const viewport = image.closest(".diagram-scroll");
          assert(viewport.scrollWidth <= viewport.clientWidth + 1, "Compact diagram requires sideways scrolling");
        } finally { restore(); }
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
          assert(root.querySelector('[data-action="flag"] svg[aria-hidden="true"]')
            && root.querySelector('[data-action="flag"] [data-action-label]').textContent === "Unflag question",
          "Flag or answer updates removed the action icon or its label");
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
      const guideLink = [...root.querySelectorAll("a")].find((link) => link.textContent === "Revisit the study guide");
      assert(guideLink?.href === new URL("./", base).href, "Exam results must link to the Study Guide homepage");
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

  const guide = await load("02-study-guide-full.html");
  const hub = await load("02-study-guide.html");
  const learningConfig = JSON.parse(new DOMParser().parseFromString(hub, "text/html").querySelector("#guide-learning-data").textContent);
  const shellFrame = await mount(guide, { width: 320 });
  try {
    const doc = shellFrame.contentDocument;
    const win = shellFrame.contentWindow;
    const groups = [...doc.querySelectorAll("[data-shell-tabs]")];
    assert(groups.length > 1, "Guide is missing paired shell examples");
    const group = groups[0];
    revealAncestors(group);
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const panels = [...group.querySelectorAll('[role="tabpanel"]')];
    const copy = group.querySelector("[data-copy-code]");
    const status = group.querySelector('[role="status"]');
    const selected = (index) => tabs[index].getAttribute("aria-selected") === "true"
      && tabs[index].tabIndex === 0 && !panels[index].hidden && panels[1 - index].hidden;
    assert(selected(0) && tabs[0].textContent === "Bash" && tabs[1].textContent === "PowerShell",
      "Bash is not the default or PowerShell is missing");
    copy.click(); await tick();
    assert(win.__copied.at(-1) === panels[0].querySelector("pre code").textContent, "Bash copy includes another shell or line numbers");
    tabs[1].click();
    assert(selected(1) && doc.activeElement === tabs[1] && status.textContent === ""
      && copy.getAttribute("aria-label") === "Copy PowerShell code", "Shell selection lost focus or left stale copy feedback");
    copy.click(); await tick();
    assert(win.__copied.at(-1) === panels[1].querySelector("pre code").textContent, "PowerShell copy did not use the selected commands");
    assert(groups[1].querySelector('[data-shell-tab="bash"]').getAttribute("aria-selected") === "true",
      "Selecting a shell changed another example");
    for (const [key, index] of [["ArrowRight", 0], ["ArrowLeft", 1], ["Home", 0], ["End", 1]]) {
      doc.activeElement.dispatchEvent(new win.KeyboardEvent("keydown", { key, bubbles: true }));
      assert(selected(index) && doc.activeElement === tabs[index], `Shell keyboard navigation failed for ${key}`);
    }
    let finishCopy;
    win.navigator.clipboard.writeText = () => new Promise((resolve) => { finishCopy = resolve; });
    copy.click();
    tabs[0].click();
    finishCopy(); await tick();
    assert(status.textContent === "" && !copy.disabled, "A pending copy reported success for a different shell");
    for (const sheet of doc.styleSheets) {
      for (const rule of sheet.cssRules) if (rule.media?.mediaText === "print") rule.media.mediaText = "all";
    }
    assert(panels.every((panel) => panel.checkVisibility() && panel.querySelector(".code-language").checkVisibility())
      && !copy.checkVisibility() && !group.querySelector(".shell-tablist").checkVisibility(), "Print hides a shell or shows interactive tabs");
  } finally { shellFrame.remove(); }
  const shellNoJS = await mount(guide, { noScripts: true, width: 320 });
  try {
    const group = shellNoJS.contentDocument.querySelector("[data-shell-tabs]");
    revealAncestors(group);
    assert([...group.querySelectorAll("[data-shell-panel]")].every((panel) => panel.checkVisibility()
      && panel.querySelector(".code-language").checkVisibility()) && !group.querySelector(".shell-toolbar").checkVisibility(),
    "Without JavaScript, a shell is hidden or nonfunctional tabs are exposed");
  } finally { shellNoJS.remove(); }
  for (const clipboard of ["missing", "denied"]) {
    const frame = await mount(guide, { clipboard });
    try {
      const card = frame.contentDocument.querySelector("[data-shell-tabs]");
      revealAncestors(card);
      for (const tab of card.querySelectorAll("[data-shell-tab]")) {
        tab.click();
        card.querySelector("[data-copy-code]").click();
        await tick();
        assert(card.querySelector('[role="status"]').dataset.state === "manual", "Clipboard failure is silent");
        assert(frame.contentWindow.getSelection().getRangeAt(0).toString()
          === card.querySelector(".shell-panel:not([hidden]) pre code").textContent, "Manual copy selects another shell or line numbers");
      }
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
    assert(doc.querySelector('.exam-warning[role="alert"]').textContent.includes("could not start")
      && !doc.querySelector(".study-article h3") && !doc.querySelector(".study-article table"), "Broken bank exposes keys or fails silently");
  } finally { invalidBank.remove(); }
  const viewports = [320, 375, 390, 768, 900, 1024, 1280, 1440];
  async function waitForContents(win, condition, message) {
    const deadline = performance.now() + 2000;
    while (!condition()) {
      assert(performance.now() < deadline, message);
      await new Promise((resolve) => win.requestAnimationFrame(resolve));
    }
  }
  async function checkAnnotations(placementOnly = false) {
    const key = "ai200.annotations.v1:11-azure-container-registry-and-acr-tasks-c1-c2";
    const html = await load("guide-11-azure-container-registry-and-acr-tasks-c1-c2.html");
    const select = (frame, element) => {
      const doc = frame.contentDocument;
      const range = doc.createRange();
      range.selectNodeContents(element);
      const selection = frame.contentWindow.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      doc.dispatchEvent(new frame.contentWindow.Event("selectionchange"));
    };
    const revealTools = (doc) => {
      const toggle = doc.querySelector(".reading-dock-toggle");
      if (toggle?.checkVisibility() && toggle.getAttribute("aria-expanded") === "false") toggle.click();
    };
    const review = (doc) => {
      doc.defaultView.getSelection().removeAllRanges();
      revealTools(doc);
      const trigger = doc.querySelector("[data-highlight-review]");
      assert(trigger?.checkVisibility(), "Saved quotes have no accessible review entry");
      trigger.click();
    };
    const frame = await mount(html, { width: 390 });
    let snapshot;
    const highlightsOff = JSON.stringify({ schema: 1, completed: [], lastLesson: null, highlights: false });
    try {
      const doc = frame.contentDocument;
      const win = frame.contentWindow;
      assert(!doc.querySelector("[data-annotation-tools] .bookmarkable-heading, dialog .bookmarkable-heading"),
        "Annotation controls are incorrectly offered as bookmarkable reading sections");
      const tools = doc.querySelector("[data-annotation-tools]");
      assert(tools.classList.contains("visually-hidden") && !doc.querySelector(".annotation-tools, #annotation-tools-title")
        && doc.querySelector("[data-highlight-review] [data-personal-count]")?.hidden
        && doc.querySelector("[data-highlight-review]").getAttribute("aria-label") === "Highlights",
      "Empty highlights should not show a count chip or extra annotation controls");
      review(doc);
      const modal = doc.querySelector("[data-personal-dialog]");
      const empty = modal.querySelector("[data-personal-empty]");
      assert(modal.open && !modal.querySelector("details") && empty.checkVisibility()
        && empty.textContent.includes("tap the highlighter icon"),
      "Empty Highlights should show a short instruction without a separate help section");
      for (const width of [320, 390, 594, 768, 1280]) {
        frame.style.width = `${width}px`;
        assertCenteredDialog(modal);
        assert(modal.scrollWidth <= modal.clientWidth + 1
          && doc.documentElement.scrollWidth <= width,
        `Empty highlight dialog overflows at ${width}px`);
      }
      doc.querySelector("[data-close-personal]").click();
      frame.style.width = "390px";
      const originalText = [...doc.querySelectorAll(".official-unit")].map((unit) => unit.textContent);
      const originalCode = [...doc.querySelectorAll("pre code")].map((code) => code.textContent);
      const paragraph = [...doc.querySelectorAll(".official-unit p")].find((item) => item.querySelector("code"));
      paragraph.scrollIntoView({ behavior: "instant", block: "center" });
      select(frame, paragraph);
      assert(!doc.querySelector("[data-personal-selection]").hidden, "Valid prose selection has no save action");
      const selectionBar = doc.querySelector("[data-personal-selection]");
      let selectedRange = win.getSelection().getRangeAt(0);
      let selectedRect = selectedRange.getClientRects()[0];
      let barBounds = selectionBar.getBoundingClientRect();
      assert(selectionBar.querySelectorAll("button").length === 1
        && selectionBar.querySelector("button").textContent.trim() === ""
        && selectionBar.querySelector('button.ui-primary[aria-label="Save highlight"][title="Save highlight"] svg.highlight-icon[aria-hidden="true"][focusable="false"]')
        && [...selectionBar.children].filter((element) => element.checkVisibility()).length === 1
        && !selectionBar.querySelector("[data-personal-preview], [data-cancel-personal]"),
      "Valid selections should show one accessible, primary icon-only highlight button");
      const emoji = doc.createTextNode("\u{1F600}");
      paragraph.append(emoji);
      const singleCharacter = doc.createRange();
      singleCharacter.selectNodeContents(emoji);
      win.getSelection().removeAllRanges();
      win.getSelection().addRange(singleCharacter);
      doc.dispatchEvent(new win.Event("selectionchange"));
      assert(!selectionBar.hidden && !doc.querySelector("[data-save-personal]").disabled,
        "A single Unicode character cannot be highlighted");
      emoji.remove();
      select(frame, paragraph);
      selectedRange = win.getSelection().getRangeAt(0);
      for (const width of [320, 390, 1280]) {
        frame.style.width = `${width}px`;
        win.dispatchEvent(new win.Event("resize"));
        paragraph.scrollIntoView({ behavior: "instant", block: "center" });
        win.dispatchEvent(new win.Event("scroll"));
        selectedRect = selectedRange.getBoundingClientRect();
        barBounds = selectionBar.getBoundingClientRect();
        const lastLine = [...selectedRange.getClientRects()].filter((rect) => rect.width || rect.height).at(-1);
        const viewportLeft = win.visualViewport?.offsetLeft ?? 0;
        const viewportWidth = win.visualViewport?.width ?? win.innerWidth;
        const expectedRight = Math.min(viewportLeft + viewportWidth - 8,
          Math.max(viewportLeft + 8 + barBounds.width, lastLine.right));
        assert(Math.abs(barBounds.right - expectedRight) <= 1,
          `Save highlight must align to the right of the last selected line at ${width}px`);
        assert(barBounds.left >= 0 && barBounds.right <= width && barBounds.top >= 0
          && barBounds.bottom <= 850 && barBounds.height <= 180,
          `Selection popover does not fit beside the selected text at ${width}px: ${barBounds.left},${barBounds.top}-${barBounds.right},${barBounds.bottom}, viewport ${win.innerWidth}x${win.innerHeight}, style ${selectionBar.style.left}/${selectionBar.style.top}`);
        const save = doc.querySelector("[data-save-personal]").getBoundingClientRect();
        assert(save.height >= 44 && save.width >= 44 && barBounds.width <= 64 && save.width < barBounds.width + 1
          && barBounds.top >= selectedRect.bottom && barBounds.top - selectedRect.bottom <= 12,
        `Save highlight should stay below the entire selection with a touch-friendly, compact action (bar ${barBounds.left},${barBounds.top}-${barBounds.right},${barBounds.bottom}; selection ${selectedRect.left},${selectedRect.top}-${selectedRect.right},${selectedRect.bottom})`);
        doc.documentElement.style.fontSize = "150%";
        const enlarged = doc.querySelector("[data-personal-selection]");
        assert(enlarged.scrollWidth <= enlarged.clientWidth + 1
          && enlarged.getBoundingClientRect().right <= width
          && doc.documentElement.scrollWidth <= width,
        "Selection actions overflow at maximum supported text size");
        doc.documentElement.style.fontSize = "";
      }
      win.scrollBy({ top: selectedRange.getBoundingClientRect().bottom - win.innerHeight + 20, behavior: "instant" });
      doc.dispatchEvent(new win.Event("selectionchange"));
      selectedRect = selectedRange.getBoundingClientRect();
      barBounds = selectionBar.getBoundingClientRect();
      assert(selectionBar.dataset.placement === "above" && barBounds.bottom <= selectedRect.top,
        "Save highlight must move above the selection when it cannot fit below");
      if (placementOnly) return;
      doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      assert(selectionBar.hidden && win.getSelection().isCollapsed, "Escape does not dismiss the save bar");
      select(frame, paragraph);
      win.getSelection().removeAllRanges();
      doc.dispatchEvent(new win.Event("selectionchange"));
      assert(selectionBar.hidden, "Clearing a selection does not dismiss the save bar");
      select(frame, paragraph);
      doc.querySelector("[data-save-personal]").click();
      await tick();
      assert(JSON.parse(win.__store.get(key)).highlights.length === 1
        && [...paragraph.querySelectorAll("mark.personal-highlight")].map((mark) => mark.textContent).join("") === paragraph.textContent,
      "Cross-inline-element selection was not saved and painted exactly");
      paragraph.querySelector("mark.personal-highlight").click();
      assert(doc.querySelector("[data-personal-dialog]").open, "Tapping a personal mark does not open its review");
      doc.querySelector("[data-close-personal]").click();
      await waitForContents(win, () => doc.activeElement === paragraph,
        "Closing highlight review does not return focus to the tapped passage");
      const guide = doc.querySelector(".official-unit mark.study-highlight").closest("p, li, td");
      select(frame, guide);
      doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "H", altKey: true, shiftKey: true, bubbles: true }));
      await tick();
      assert(JSON.parse(win.__store.get(key)).highlights.length === 2, "Keyboard saving a guide-overlapping mark failed");
      assert(doc.querySelector("[data-personal-count]").textContent === "2"
        && !doc.querySelector("[data-personal-count]").hidden, "Toolbar highlight count is stale or hidden after saving");
      const savedHighlights = win.__store.get(key);
      review(doc);
      assert(doc.querySelector("[data-personal-dialog]").open
        && !doc.querySelector("[data-highlight-review]").hasAttribute("aria-pressed")
        && win.__store.get(key) === savedHighlights,
      "Highlights should open saved passages without toggling visibility or modifying them");
      doc.querySelector("[data-close-personal]").click();
      for (const theme of ["light", "dark"]) {
        doc.documentElement.dataset.theme = theme;
        const markStyle = win.getComputedStyle(doc.querySelector("mark.personal-highlight"));
        assert(markStyle.backgroundColor !== "rgba(0, 0, 0, 0)"
          && contrastRatio(markStyle.color, markStyle.backgroundColor) >= 4.5,
        `Personal marks disappear or lose contrast in ${theme} mode`);
      }
      assert(JSON.stringify([...doc.querySelectorAll(".official-unit")].map((unit) => unit.textContent)) === JSON.stringify(originalText)
        && JSON.stringify([...doc.querySelectorAll("pre code")].map((code) => code.textContent)) === JSON.stringify(originalCode),
      "Personal highlighting changes official teaching or code");
      review(doc);
      const dialog = doc.querySelector("[data-personal-dialog]");
      assert(dialog.open && dialog.querySelectorAll("[data-personal-entry]").length === 2,
        "Saved highlights are missing from review");
      assert(!empty.checkVisibility(), "Highlight review shows empty-state guidance alongside saved highlights");
      assert(!dialog.querySelector("[data-personal-dialog-status]").checkVisibility(),
        "Highlight review shows an outdated save status");
      for (const [selector, label] of [
        ["[data-close-personal]", "Close highlights"], ["[data-remove-personal]", "Remove highlight"],
      ]) {
        const control = dialog.querySelector(selector);
        const icon = control.querySelector('svg[aria-hidden="true"]');
        assert(icon && control.textContent.trim() === "" && control.getAttribute("aria-label") === label
          && control.title === label, "Highlight icon controls need accessible labels and tooltips");
      }
      for (const width of [320, 390, 1280]) {
        frame.style.width = `${width}px`;
        assert(dialog.getBoundingClientRect().width <= width && dialog.scrollWidth <= dialog.clientWidth + 1,
          "Personal-highlight review overflows its viewport");
        const close = dialog.querySelector("[data-close-personal]").getBoundingClientRect();
        const heading = dialog.querySelector("h2").getBoundingClientRect();
        assert(close.width >= 44 && close.height >= 44 && close.left >= heading.right
          && close.right <= dialog.getBoundingClientRect().right,
        "Highlight close icon overlaps its title or loses its touch target");
        for (const button of dialog.querySelectorAll(".annotation-actions button")) {
          const bounds = button.getBoundingClientRect();
          assert(bounds.width >= 44 && bounds.height >= 44, "Highlight actions lose their touch targets");
        }
      }
      frame.style.width = "390px";
      dialog.querySelector("[data-remove-personal]").click();
      await tick();
      assert(JSON.parse(win.__store.get(key)).highlights.length === 1, "Removing a personal mark was not saved");
      const undo = dialog.querySelector("[data-personal-undo]");
      const bodyBounds = dialog.querySelector(".study-dialog-body").getBoundingClientRect();
      const undoBounds = undo.getBoundingClientRect();
      assert(undo.textContent.trim() === "Undo" && undo.getAttribute("aria-label") === "Undo highlight removal"
        && Math.abs(undoBounds.left - bodyBounds.left) <= 0.5 && undoBounds.width < bodyBounds.width,
      "Undo loses its label or compact alignment");
      undo.click();
      await tick();
      assert(JSON.parse(win.__store.get(key)).highlights.length === 2, "Undo did not restore the personal mark");
      dialog.querySelector("[data-go-personal]").click();
      assert(!dialog.open && doc.activeElement.matches("[data-personal-block]"), "Returning to a passage loses focus");
      const third = [...doc.querySelectorAll(".official-unit p")]
        .find((item) => item !== paragraph && item !== guide && item.textContent.length > 50);
      win.__storageMode = "write-denied";
      select(frame, third);
      doc.querySelector("[data-save-personal]").click();
      await tick();
      win.__storageMode = "ok";
      assert(doc.querySelector("[data-personal-issue]").checkVisibility()
        && doc.querySelector("[data-personal-retry]").checkVisibility()
        && JSON.parse(win.__store.get(key)).highlights.length === 2,
      "Failed highlight write is hidden or claims to have saved");
      const recoveryLink = doc.querySelector("[data-personal-selection] a");
      assert(doc.querySelector(recoveryLink.getAttribute("href")) === doc.querySelector("[data-personal-issue]"),
        "Failed-save recovery link targets hidden annotation tools");
      doc.querySelector("[data-personal-retry]").click();
      assert(!doc.querySelector("[data-personal-issue]").checkVisibility(), "Recovered storage leaves an error panel visible");
      select(frame, third);
      doc.querySelector("[data-save-personal]").click();
      await tick();
      assert(JSON.parse(win.__store.get(key)).highlights.length === 3, "Highlight storage did not recover");
      snapshot = win.__store.get(key);
      const more = doc.querySelector(".site-menu-toggle");
      more.click();
      const entry = doc.querySelector("#quick-access .quick-access-rows > :last-child > [data-all-highlights]");
      assert(entry?.checkVisibility() && entry.parentElement.previousElementSibling.id === "reading-settings",
        "Highlights is not a separate row after Bookmarks in Quick access");
      entry.click();
      const collection = doc.querySelector("#all-highlights-dialog");
      const link = collection.querySelector("a");
      const id = link.hash.slice("#personal-highlight-".length);
      assert(collection.open && !doc.querySelector("[data-personal-dialog]").open
        && more.getAttribute("aria-expanded") === "false" && collection.querySelectorAll("a").length === 3,
      "The collection did not open separately with the current lesson's saved quotes");
      link.click();
      await tick();
      assert(!collection.open && doc.activeElement.querySelector(`mark[data-personal-id="${id}"]`),
        "The collection did not jump to the exact saved highlight on this page");
      win.__store.set(key, JSON.stringify({ schema: 1, highlights: [] }));
      win.dispatchEvent(new win.StorageEvent("storage", { key }));
      assert(!doc.querySelector("mark.personal-highlight") && doc.querySelector("[data-personal-count]").hidden,
        "Cross-tab removal leaves stale marks or an empty count chip");
      win.__store.set(key, snapshot);
      win.dispatchEvent(new win.StorageEvent("storage", { key }));
      assert(doc.querySelector("mark.personal-highlight"), "Cross-tab refresh does not restore marks");
      select(frame, doc.querySelector("pre code"));
      assert(selectionBar.hidden && doc.querySelector("[data-save-personal]").disabled && win.__store.get(key) === snapshot,
        "Code-block selection must not show a save bar, alter code, or save an unsupported anchor");
      select(frame, doc.querySelector(".official-heading"));
      assert(selectionBar.hidden && doc.querySelector("[data-save-personal]").disabled,
        "Heading selections must not show a save bar");
      assert(win.__errors.length === 0, `Annotation errors: ${win.__errors.join("; ")}`);
    } finally { frame.remove(); }
    const destination = "guide-11-azure-container-registry-and-acr-tasks-c1-c2.html";
    const home = await mount(await load("02-study-guide.html"), { width: 320 });
    let target;
    try {
      const doc = home.contentDocument;
      const win = home.contentWindow;
      const more = doc.querySelector(".site-menu-toggle");
      const openCollection = () => { more.click(); doc.querySelector("[data-all-highlights]").click(); };
      const collection = doc.querySelector("#all-highlights-dialog");
      openCollection();
      assert(collection.open && !collection.querySelector("[data-highlight-lessons] section")
        && collection.querySelector("[data-collection-status]").textContent.includes("No saved highlights"),
      "An empty collection lists lessons or sections without highlights");
      collection.querySelector("button").click();
      await tick();
      win.__store.set(key, snapshot);
      const config = JSON.parse(doc.querySelector("#study-library-data").textContent);
      const second = config.pages.find((page) => page.lessonId && page.path !== destination);
      const secondKey = `ai200.annotations.v1:${second.lessonId}`;
      const quote = "<b>Saved as plain text</b>";
      const [owner, sectionTitle] = Object.entries(second.highlightSections)[0];
      win.__store.set(secondKey, JSON.stringify({ schema: 1, highlights: [
        { id: "other-lesson", block: `${owner}:0`, context: quote, quote, start: 0, end: quote.length },
      ] }));
      const brokenKey = `ai200.annotations.v1:${config.pages.find((page) => page.lessonId && ![destination, second.path].includes(page.path)).lessonId}`;
      win.__store.set(brokenKey, "not JSON");
      doc.documentElement.style.setProperty("--text-size-scale", 1.5);
      openCollection();
      const groups = collection.querySelectorAll("[data-highlight-lessons] section");
      assertCenteredDialog(collection);
      assert(groups.length === 2 && [...groups].some((group) => group.querySelector("h3").textContent.includes(second.label)
        && group.querySelectorAll("h4").length === 1 && group.querySelector("h4").textContent === sectionTitle
        && group.querySelector("a").textContent === quote)
        && !collection.querySelector("a b") && collection.scrollWidth <= collection.clientWidth + 1
        && collection.querySelector("[data-collection-status]").textContent.includes("1 lesson")
        && win.__store.get(brokenKey) === "not JSON", "Cross-lesson groups, responsive layout, or damaged-record isolation failed");
      target = new URL(collection.querySelector(`a[href^="${destination}#"]`).href);
      collection.querySelector("button").click();
      await tick();
      assert(doc.activeElement === more, "Closing all highlights did not return focus to More");
    } finally { home.remove(); }
    const linked = await mount(html, { hash: target.hash, seed: [key, snapshot], navigationType: "reload" });
    try {
      const doc = linked.contentDocument;
      const id = target.hash.slice("#personal-highlight-".length);
      assert(doc.activeElement.querySelector(`mark[data-personal-id="${id}"]`), "A cross-page highlight link did not open the matching text");
    } finally { linked.remove(); }
    const restored = await mount(html, { width: 320, seeds: [[key, snapshot], [learningKey, highlightsOff]] });
    try {
      const doc = restored.contentDocument;
      assert(doc.querySelector("mark.personal-highlight") && doc.querySelector("[data-personal-count]").textContent === "3",
        "Saved personal marks did not survive a reload");
      revealTools(doc);
      assert(doc.querySelector("[data-highlight-review]").checkVisibility()
        && !doc.documentElement.classList.contains("highlights-off"),
        "A retired Highlights-off preference must not hide annotation tools or marks");
      doc.documentElement.style.fontSize = "150%";
      review(doc);
      const dialog = doc.querySelector("[data-personal-dialog]");
      assert(dialog.scrollWidth <= dialog.clientWidth + 1 && doc.documentElement.scrollWidth <= 320,
        "Annotation review clips at maximum supported text size");
    } finally { restored.remove(); }
    const updatedWhileOpen = await mount(html, { seed: [key, snapshot] });
    try {
      const doc = updatedWhileOpen.contentDocument;
      review(doc);
      const record = JSON.parse(snapshot).highlights[0];
      [...doc.querySelectorAll("[data-personal-block]")]
        .find((element) => element.dataset.personalBlock === record.block).append(" Updated.");
      doc.querySelector("[data-personal-list] button").click();
      assert(doc.querySelector("[data-personal-dialog]").open
        && doc.querySelector("[data-personal-list] button").disabled
        && doc.querySelector("[data-personal-dialog-status]").textContent.includes("could not be matched safely")
        && updatedWhileOpen.contentWindow.__store.get(key) === snapshot,
      "A passage changed during review fails silently or loses the saved quote");
    } finally { updatedWhileOpen.remove(); }
    const stale = JSON.parse(snapshot);
    stale.highlights = [{ ...stale.highlights[0], context: stale.highlights[0].context + " Updated." }];
    const changed = await mount(html, { seed: [key, JSON.stringify(stale)] });
    try {
      const doc = changed.contentDocument;
      review(doc);
      assert(!doc.querySelector("mark.personal-highlight") && doc.querySelector("[data-missing-passage]")
        && doc.querySelector("[data-personal-list] button").disabled,
      "Outdated highlight was discarded or attached to guessed text");
    } finally { changed.remove(); }
    const broken = await mount(html, { seeds: [[key, "{broken"], ["unrelated-study-data", "retained"]] });
    try {
      const doc = broken.contentDocument;
      assert(!doc.querySelector("[data-personal-issue]").hidden
        && !doc.querySelector("[data-personal-count]").hidden
        && doc.querySelector("[data-personal-count]").textContent === "?"
        && broken.contentWindow.__store.get(key) === "{broken", "Damaged highlights were silently replaced");
      doc.querySelector("[data-personal-reset]").click();
      doc.querySelector("[data-personal-cancel-reset]").click();
      assert(broken.contentWindow.__store.get(key) === "{broken", "Cancelling reset deletes saved data");
      broken.contentWindow.__store.set(key, snapshot);
      doc.querySelector("[data-personal-reset]").click();
      doc.querySelector("[data-personal-confirm-reset]").click();
      await tick();
      assert(broken.contentWindow.__store.get(key) === snapshot, "Reset overwrites a concurrent storage repair");
      broken.contentWindow.__store.set(key, "{broken");
      broken.contentWindow.dispatchEvent(new broken.contentWindow.StorageEvent("storage", { key }));
      doc.querySelector("[data-personal-reset]").click();
      doc.querySelector("[data-personal-confirm-reset]").click();
      await tick();
      assert(JSON.parse(broken.contentWindow.__store.get(key)).highlights.length === 0
        && broken.contentWindow.__store.get("unrelated-study-data") === "retained",
      "Confirmed personal reset touches other saved data");
    } finally { broken.remove(); }
    const denied = await mount(html, { width: 390, storage: "read-denied" });
    try {
      const doc = denied.contentDocument;
      assert(!doc.querySelector("[data-personal-issue]").hidden
        && denied.contentWindow.__store.get(key) === undefined, "Denied reads silently create empty personal saves");
      denied.contentWindow.__storageMode = "ok";
      doc.querySelector("[data-personal-retry]").click();
      assert(doc.querySelector("[data-personal-issue]").hidden, "Personal highlights cannot recover from denied reads");
    } finally { denied.remove(); }
    const noScripts = await mount(html, { width: 320, noScripts: true });
    try {
      const doc = noScripts.contentDocument;
      assert(doc.querySelector("[data-highlight-review]").hidden && doc.querySelector("[data-personal-selection]").hidden
        && [...doc.querySelectorAll("[data-guide-callout]")].every((box) => box.checkVisibility())
        && doc.querySelector(".official-unit mark.study-highlight"),
      "Static study annotations require JavaScript");
    } finally { noScripts.remove(); }
    const functionsHTML = await load("guide-33-azure-functions-i3-i4.html");
    const tablet = await mount(functionsHTML, { width: 1024, seeds: [[key, snapshot], [learningKey, highlightsOff]] });
    let functionsSnapshot;
    const functionsKey = "ai200.annotations.v1:33-azure-functions-i3-i4";
    try {
      const doc = tablet.contentDocument, win = tablet.contentWindow;
      const paragraphs = [...doc.querySelectorAll(".official-unit p")].filter((item) => item.textContent.length > 50);
      const range = doc.createRange();
      range.setStart(paragraphs[0].firstChild, 0);
      range.setEndAfter(paragraphs[1]);
      const selection = win.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      doc.dispatchEvent(new win.Event("selectionchange"));
      const popover = doc.querySelector("[data-personal-selection]");
      const hint = popover.querySelector(".annotation-feedback");
      const rem = parseFloat(win.getComputedStyle(doc.documentElement).fontSize);
      assert(popover.checkVisibility() && hint.checkVisibility()
        && !doc.querySelector("[data-save-personal]").checkVisibility()
        && hint.textContent.includes("one paragraph")
        && popover.getBoundingClientRect().width <= 16 * rem + 1,
      "A selection spanning paragraphs should show only a compact boundary hint, not an unavailable action");
      select(tablet, paragraphs[0]);
      doc.dispatchEvent(new win.Event("touchend", { bubbles: true }));
      await tick();
      const save = doc.querySelector("[data-save-personal]");
      assert(!save.disabled && save.checkVisibility(), "Tablet selection outside ACR has no usable Save highlight action");
      const down = new win.PointerEvent("pointerdown", { pointerType: "touch", bubbles: true, cancelable: true });
      save.dispatchEvent(down);
      assert(!down.defaultPrevented, "Touch saving cancels the native tap/click interaction");
      selection.removeAllRanges();
      doc.dispatchEvent(new win.Event("selectionchange"));
      save.dispatchEvent(new win.PointerEvent("pointerup", { pointerType: "touch", bubbles: true }));
      await tick();
      assert(!save.disabled && save.checkVisibility(), "A touch tap clears the pending quote before its click");
      save.click();
      functionsSnapshot = win.__store.get(functionsKey);
      assert(JSON.parse(functionsSnapshot).highlights.length === 1 && win.__store.get(key) === snapshot
        && doc.querySelector("[data-personal-count]").textContent === "1",
      "Saving in another lesson overwrites ACR highlights or fails to update the lesson count");
      review(doc);
      assert(doc.querySelector("[data-personal-dialog]").open
        && doc.querySelectorAll("[data-personal-entry]").length === 1
        && !doc.documentElement.classList.contains("highlights-off"),
      "Tablet Highlights fails to open the saved list or restores the removed visibility setting");
      doc.querySelector("[data-close-personal]").click();
      await waitForContents(win, () => doc.activeElement === doc.querySelector("[data-highlight-review]"),
        "Closing the dialog does not return focus to Highlights");
      assert(win.__errors.length === 0, `Tablet highlight errors: ${win.__errors.join("; ")}`);
    } finally { tablet.remove(); }
    const otherReload = await mount(functionsHTML, {
      seeds: [[key, snapshot], [functionsKey, functionsSnapshot], [learningKey, "{broken"]],
    });
    try {
      const doc = otherReload.contentDocument;
      assert(doc.querySelector("[data-personal-count]").textContent === "1"
        && doc.querySelector("mark.personal-highlight"), "The other lesson's saved highlights do not survive reload");
      review(doc);
      assert(doc.querySelector("[data-personal-dialog]").open,
        "Unavailable completion storage incorrectly disables the independent highlight library");
    } finally { otherReload.remove(); }
  }
  await checkAnnotations();
  const entry = new DOMParser().parseFromString(await load("index.html"), "text/html");
  assert(!entry.querySelector('meta[http-equiv="refresh"]')
    && entry.querySelector(".study-article [data-learning-panel]")
    && entry.body.isEqualNode(new DOMParser().parseFromString(hub, "text/html").body),
  "The default entry must render the Study Guide directly and preserve the legacy page");
  {
    const fixtures = '<div class="table-wrap" role="region" tabindex="0" id="complex-table-fixture">'
      + '<table><thead><tr><th colspan="2">Combined header</th><th>Result</th><th>Status</th></tr></thead>'
      + '<tbody><tr><td>First value</td><td>Second value</td><td>Third value</td><td>Ready</td></tr></tbody></table></div>';
    const html = await load("guide-11-azure-container-registry-and-acr-tasks-c1-c2.html");
    const frame = await mount(html.replace("</article>", `${fixtures}</article>`), { width: 390 });
    try {
      const doc = frame.contentDocument;
      const wrapper = doc.querySelector("#complex-table-fixture");
      assert(!wrapper.querySelector("table").hasAttribute("data-mobile-cards"),
        "Merged table headers must retain their original column relationships");
      await waitForContents(frame.contentWindow, () => wrapper.hasAttribute("data-overflow"),
        "Complex mobile table needs horizontal scroll guidance");
      assert(frame.contentWindow.getComputedStyle(wrapper, "::before").content.includes("Swipe or scroll"),
        "Complex mobile table has no visible scrolling hint");
      wrapper.focus();
      assert(doc.activeElement === wrapper, "Complex table cannot be reached by keyboard");
      frame.style.width = "1280px";
      await waitForContents(frame.contentWindow, () => !wrapper.hasAttribute("data-overflow"),
        "Table scrolling hint must disappear when every column fits");
      assert(frame.contentWindow.getComputedStyle(wrapper.querySelector("table")).display === "table",
        "Desktop tables must retain their native layout");
      frame.style.width = "320px";
      await waitForContents(frame.contentWindow, () => wrapper.hasAttribute("data-overflow"),
        "Table scrolling guidance must return after a phone-width resize");
      assert(frame.contentWindow.__errors.length === 0,
        `Table resizing errors: ${frame.contentWindow.__errors.join("; ")}`);
    } finally { frame.remove(); }
    const fallback = await mount(html, { width: 320, noScripts: true });
    try {
      const doc = fallback.contentDocument;
      const table = [...doc.querySelectorAll("table")]
        .find((element) => element.textContent.includes("disableWorkingDirectoryOverride"));
      const restore = revealAncestors(table);
      try {
        const minimumColumn = 8 * parseFloat(fallback.contentWindow.getComputedStyle(doc.documentElement).fontSize);
        assert([...table.rows[0].cells].every((cell) => cell.getBoundingClientRect().width >= minimumColumn)
          && doc.documentElement.scrollWidth <= 320,
        "Tables without JavaScript must retain readable, contained columns");
      } finally { restore(); }
    } finally { fallback.remove(); }
  }
  const responsiveFiles = [
    "02-study-guide.html", "03-lab-workbook.html",
    "12-exam-center.html", "02-study-guide-full.html", ...files,
    ...learningConfig.lessons.map((lesson) => lesson.path),
  ];
  const typography = await checkTypography(responsiveFiles);
  for (const width of viewports) {
    for (const file of responsiveFiles) {
      const frame = await mount(await load(file), { width });
      try {
        const doc = frame.contentDocument;
        const root = doc.querySelector("article");
        const checkViewport = (state) => assert(doc.documentElement.scrollWidth <= width,
          `${file}: ${state} page overflow at ${width}px`);
        checkViewport("initial");
        assert(parseFloat(frame.contentWindow.getComputedStyle(doc.documentElement).fontSize) === (width < 700 ? 14 : 16),
          `${file}: incorrect responsive root font size at ${width}px`);
        const examsLink = doc.querySelector(".menu-exams");
        const examsStyle = frame.contentWindow.getComputedStyle(examsLink);
        const themeStyle = frame.contentWindow.getComputedStyle(doc.documentElement);
        assert(JSON.stringify(colorChannels(examsStyle.backgroundColor))
            !== JSON.stringify(colorChannels(themeStyle.getPropertyValue("--primary-bg").trim()))
          && contrastRatio(examsStyle.color, examsStyle.backgroundColor === "rgba(0, 0, 0, 0)"
            ? themeStyle.getPropertyValue("--surface").trim() : examsStyle.backgroundColor) >= 4.5,
        `${file}: Exams menu link should remain readable`);
        if (width < 700) {
          for (const actions of root.querySelectorAll(".hero-actions, .exam-actions")) {
            if (!actions.checkVisibility()) continue;
            const buttons = [...actions.children].filter((item) => item.matches("button, .ui-button"));
            if (buttons.length !== 2) continue;
            const [first, second] = buttons.map((button) => button.getBoundingClientRect());
            assert(Math.abs(first.top - second.top) <= 1 && first.height >= 44 && second.height >= 44,
              `${file}: paired mobile actions stack unnecessarily or lose touch targets`);
          }
        }
        const primary = [...doc.querySelectorAll(".site-header a")].filter((link) => !link.closest(".topic-menu"));
        const destinations = [
          ["02-study-guide.html", "Study guide"],
          ["03-lab-workbook.html", "Labs"],
          ["12-exam-center.html", "Exam Center"],
        ];
        assert(JSON.stringify(primary.map((link) => [link.getAttribute("href"),
          link.getAttribute("aria-label") || link.textContent.trim()])) === JSON.stringify(destinations),
        `${file}: primary navigation is not the three approved destinations`);
        const footer = [...doc.querySelectorAll('.site-footer nav[aria-label="Site information"] a')];
        assert(JSON.stringify(footer.map((link) => [link.getAttribute("href"), link.textContent.trim()]))
          === JSON.stringify([]),
        `${file}: editorial links must not clutter the footer`);
        for (const link of footer) {
          assert(link.checkVisibility() && link.getBoundingClientRect().height >= 44
            && link.getBoundingClientRect().width >= 44 && link.tabIndex === 0,
          `${file}: footer navigation is hidden or not keyboard/touch accessible`);
          assert(link.getAttribute("aria-current") === (link.getAttribute("href") === file ? "page" : null),
            `${file}: footer active state is incorrect`);
        }
        for (const group of root.querySelectorAll("[data-shell-tabs]")) {
          const restore = revealAncestors(group);
          try {
            const bash = group.querySelector('[data-shell-tab="bash"]');
            const powershell = group.querySelector('[data-shell-tab="powershell"]');
            assert(bash.getAttribute("aria-selected") === "true" && bash.getBoundingClientRect().height >= 44
              && powershell.getBoundingClientRect().height >= 44 && doc.getElementById(bash.getAttribute("aria-controls")).checkVisibility()
              && !doc.getElementById(powershell.getAttribute("aria-controls")).checkVisibility(),
            `${file}: shell tabs are missing, too small, or do not default to Bash`);
            powershell.click();
            checkViewport("PowerShell tab");
            bash.click();
            checkViewport("Bash tab");
          } finally {
            restore();
          }
        }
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
          for (const wrapper of root.querySelectorAll(".table-wrap")) {
            const restore = revealAncestors(wrapper);
            try {
              const table = wrapper.querySelector("table");
              const cells = [...wrapper.querySelectorAll("th, td")];
              if (table.hasAttribute("data-mobile-cards")) {
                assert(wrapper.scrollWidth <= wrapper.clientWidth + 1
                  && style(table).display === "block" && table.getAttribute("role") === "table",
                `${file}: mobile table cards overflow or lose table semantics at ${width}px`);
                for (const row of table.tBodies[0].rows) {
                  assert(row.cells[0].getBoundingClientRect().width >= wrapper.clientWidth - 26,
                    `${file}: mobile table row title does not use the reading width`);
                  [...row.cells].forEach((cell, index) => {
                    assert(cell.dataset.label === table.tHead.rows[0].cells[index].textContent.trim()
                      && cell.getAttribute("role") === "cell"
                      && (cell.dataset.label === ""
                        || frame.contentWindow.getComputedStyle(cell, "::before").content !== "none"),
                    `${file}: mobile table value loses its column label at ${width}px`);
                    assert(cell.scrollWidth <= cell.clientWidth + 1,
                      `${file}: mobile table value is clipped at ${width}px`);
                  });
                }
              } else {
                assert(cells.every((cell) => cell.getBoundingClientRect().width
                  >= 8 * parseFloat(style(doc.documentElement).fontSize)),
                  `${file}: complex table columns collapse below a readable width at ${width}px`);
              }
              for (const cell of cells.filter((cell) => cell.tagName === "TD"
                && /^(bool|Yes)$/.test(cell.textContent.trim()))) {
                const range = doc.createRange();
                const text = doc.createTreeWalker(cell, frame.contentWindow.NodeFilter.SHOW_TEXT);
                let node;
                do { node = text.nextNode(); } while (node && !node.textContent.trim());
                range.selectNodeContents(node);
                assert(range.getClientRects().length === 1,
                  `${file}: short table word wraps onto multiple lines at ${width}px`);
              }
              assert(wrapper.clientWidth <= width && doc.documentElement.scrollWidth <= width,
                `${file}: expanded table widens the mobile page at ${width}px`);
              if (wrapper.scrollWidth > wrapper.clientWidth + 1) {
                wrapper.scrollLeft = wrapper.scrollWidth;
                assert(wrapper.scrollLeft > 0
                  && wrapper.querySelector("table").getBoundingClientRect().right
                    <= wrapper.getBoundingClientRect().right + 1,
                `${file}: final table columns cannot be reached at ${width}px`);
                wrapper.scrollLeft = 0;
              }
            } finally { restore(); }
          }
          if (file === "guide-11-azure-container-registry-and-acr-tasks-c1-c2.html") {
            const table = [...root.querySelectorAll("table")]
              .find((element) => element.textContent.includes("disableWorkingDirectoryOverride"));
            const wrapper = table.closest(".table-wrap");
            const restore = revealAncestors(wrapper);
            try {
              assert(table.hasAttribute("data-mobile-cards"), "ACR reference table must become labeled mobile rows");
              await waitForContents(frame.contentWindow, () => !wrapper.hasAttribute("data-overflow"),
                "ACR mobile cards retain an unnecessary scroll hint");
              doc.documentElement.style.fontSize = "150%";
              try {
                assert(wrapper.scrollWidth <= wrapper.clientWidth + 1,
                  "ACR mobile table cards overflow at maximum text size");
                checkViewport("maximum ACR table text");
              } finally { doc.documentElement.style.fontSize = ""; }
            } finally { restore(); }
          }
          const bodyStyle = style(doc.body);
          const rootSize = parseFloat(style(doc.documentElement).fontSize);
          assert(rootSize === 14 && parseFloat(bodyStyle.fontSize) >= rootSize * 1.0625,
            "Mobile reading text does not follow the 14px root");
          const leading = parseFloat(bodyStyle.lineHeight) / parseFloat(bodyStyle.fontSize);
          assert(leading >= 1.6 && leading <= 1.75, "Mobile reading line spacing is too cramped or loose");
          for (const [selector, minimum] of [
            [".code-block pre", .875], [".study-diagram figcaption", .875],
            ["table", .9375], [".exam-option", 1],
          ]) {
            for (const element of root.querySelectorAll(selector)) {
              assert(parseFloat(style(element).fontSize) >= rootSize * minimum, `${selector} ignores the mobile type scale`);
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
          const restore = revealAncestors(figure);
          try {
            figure.scrollIntoView({ behavior: "instant", block: "start" });
            const contents = doc.querySelector(".page-contents").getBoundingClientRect();
            assert(contents.bottom <= figure.getBoundingClientRect().top, "Mobile contents covers the visual explanation");
          } finally { restore(); }
        }
        assert(!examsLink.checkVisibility() && !doc.querySelector(".header-inner").contains(examsLink),
          "Exams must be hidden in More while the menu is closed");
        const brand = doc.querySelector(".brand");
        assert(brand.checkVisibility() && brand.querySelector("svg").getBoundingClientRect().width >= 44
          && brand.tabIndex === 0 && brand.getAttribute("href") === "02-study-guide.html",
          "The brand mark is too small or does not link to the study guide");
        if (width < 700) {
          assert([...doc.querySelectorAll(".theme-toggle svg")].some((icon) => icon.checkVisibility()),
            "Compact phone utility icons are missing");
        }
        for (const selector of [".menu-exams", ".page-contents", "main", ".exam-question"]) {
          const element = doc.querySelector(selector);
          if (element) assert(parseFloat(frame.contentWindow.getComputedStyle(element).borderTopLeftRadius) <= 4,
            `${selector} retains oversized rounded corners`);
        }
        const themeButton = doc.querySelector(".theme-toggle");
        const themeBounds = themeButton.getBoundingClientRect();
        assert(themeButton.checkVisibility() && themeBounds.width >= 44 && themeBounds.height >= 44
          && themeBounds.left >= 0 && themeBounds.right <= width, "Theme switch is hidden, too small, or outside the viewport");
        const headerBounds = [...doc.querySelectorAll(".brand, .theme-toggle, .study-library-toggle, .site-menu-toggle")]
          .filter((element) => element.checkVisibility()).map((element) => element.getBoundingClientRect());
        headerBounds.forEach((left, index) => {
          for (const right of headerBounds.slice(index + 1)) assert(left.right <= right.left || right.right <= left.left
            || left.bottom <= right.top || right.bottom <= left.top, "Header controls overlap");
        });
        assert(doc.querySelector(".site-header").offsetHeight <= 54, "Closed site header wastes vertical space");
        assert(!doc.querySelector(".study-library-toggle").checkVisibility(), "Saved is visible with More closed");
        {
          const menu = doc.querySelector(".site-menu-toggle");
          const nav = doc.querySelector(".site-nav");
          assert(menu.checkVisibility() && !nav.checkVisibility(), "Mobile navigation is not collapsed initially");
          assert(menu.getBoundingClientRect().height >= 44, "Menu touch target is too small");
          const menuIcon = menu.querySelector(".action-icon");
          assert(menu.getAttribute("aria-label") === "More options" && menuIcon.checkVisibility(),
            "Icon-only menu is missing its accessible name or hamburger");
          menuIcon.dispatchEvent(new frame.contentWindow.MouseEvent("click", { bubbles: true }));
          assert(menu.getAttribute("aria-expanded") === "true" && nav.checkVisibility(), "Mobile menu did not expand");
          checkLabsAppearance(doc);
          assert(menuIcon.checkVisibility() && menu.querySelectorAll("svg").length === 1,
            "Expanded menu does not retain its hamburger icon");
          for (const link of nav.querySelectorAll("a")) {
            assert(link.checkVisibility() && link.getBoundingClientRect().height >= 44
              && link.getBoundingClientRect().width >= 44 && link.tabIndex === 0,
            "Expanded mobile destination is not keyboard/touch accessible");
            link.focus();
            assert(doc.activeElement === link, "Mobile destination cannot receive keyboard focus");
          }
          checkViewport("expanded mobile menu");
          doc.dispatchEvent(new frame.contentWindow.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          assert(!nav.checkVisibility() && doc.activeElement === menu, "Escape did not close the menu and restore focus");
        }
        if (file === "12-exam-center.html") assert(doc.querySelectorAll(".exam-card").length === 4, "Exam Center omits a set");
        if (file === "02-study-guide.html") {
          assert(root.querySelectorAll(".lesson-list .lesson-card").length === 36 && root.querySelectorAll("[data-learning-group]").length === 6,
            "Guide dashboard omits a lesson or chapter");
          assert([...root.querySelectorAll(".guide-group > h3")].filter((heading) => /^\d+\./.test(heading.textContent))
            .every((heading, index) => heading.textContent.startsWith(`${index + 1}. `)),
          "Guide chapters do not start at one or follow sequential numbering");
          const tracks = [...root.querySelectorAll("[data-learning-track]")];
          assert(tracks.length === 2 && tracks[0].dataset.learningTrack === "python"
            && tracks[1].dataset.learningTrack === "azure"
            && tracks.every((track) => !track.open && track.querySelector("summary").checkVisibility()),
          "Python and Azure should start as two compact, collapsed sections");
          if (width === 390) {
            assert(tracks[1].querySelector("summary").getBoundingClientRect().bottom + frame.contentWindow.scrollY <= 850,
              "Azure progress is pushed beyond the first phone screen");
          }
          tracks[1].querySelector("summary").click();
          assert(tracks[1].querySelector(".lesson-card").checkVisibility() && !tracks[0].open,
            "Azure cannot be expanded independently of Python");
          await waitForContents(frame.contentWindow,
            () => !doc.querySelector('[data-contents-target="azure-foundations"]').hidden,
            "Contents did not reveal the expanded Azure chapters");
          assert(!doc.querySelector('[data-contents-target="azure-foundations"]').hidden,
            "Contents did not reveal the expanded Azure chapters");
          tracks[1].querySelector("summary").click();
          await waitForContents(frame.contentWindow,
            () => doc.querySelector('[data-contents-target="azure-foundations"]').hidden,
            "Contents still lists collapsed Azure chapters");
          assert(doc.querySelector('[data-contents-target="azure-foundations"]').hidden,
            "Contents still lists collapsed Azure chapters");
        }
        if (file.startsWith("guide-")) {
          const sources = [...root.querySelectorAll("[data-official-source]")];
          const annotations = root.querySelector(".lesson-annotations");
          const summary = annotations.querySelector(":scope > summary");
          const supplementBox = summary.getBoundingClientRect();
          const finishBox = root.querySelector(".lesson-finish").getBoundingClientRect();
          assert(Math.abs(supplementBox.left - finishBox.left) <= 1
            && Math.abs(supplementBox.right - finishBox.right) <= 1,
          `${file}: the extra explanation panel extends past the lesson column at ${width}px`);
          for (const heading of root.querySelectorAll('.official-heading[id][aria-level="2"], .official-heading[id][aria-level="3"], .official-heading[id][aria-level="4"]')) {
            assert(doc.querySelector(`.page-contents a[href="#${heading.id}"]`),
              `${file}: official heading missing from contents: ${heading.id}`);
          }
          const extraHeading = annotations.querySelector("h2[id], h3[id], h4[id]");
          if (extraHeading) {
            const item = [...doc.querySelectorAll("[data-contents-target]")]
              .find((entry) => entry.dataset.contentsTarget === extraHeading.id);
            assert(item?.hidden, `${file}: closed extra explanations clutter the contents`);
            annotations.open = true;
            await waitForContents(frame.contentWindow, () => !item.hidden,
              `${file}: opened extra explanations missing from contents`);
            assert(!item.hidden, `${file}: opened extra explanations missing from contents`);
            annotations.open = false;
            await waitForContents(frame.contentWindow, () => item.hidden,
              `${file}: contents did not follow closed extra explanations`);
            assert(item.hidden, `${file}: contents did not follow closed extra explanations`);
          }
          assert([...root.querySelectorAll(".official-unit .page-metadata")]
            .every((metadata) => !metadata.checkVisibility()),
          "Section reading-time metadata must not be visible");
          const primaryHighlights = [...root.querySelectorAll(".official-unit mark.study-highlight")];
          if (file === learningConfig.lessons[0].path && width === 1280) {
            const headings = [...root.querySelectorAll(".official-heading[id]")]
              .filter((heading) => heading.checkVisibility()
                && doc.querySelector(`.page-contents a[href="#${heading.id}"]`));
            const heading = headings[Math.floor(headings.length / 2)];
            assert(heading, "Official contents scroll fixture is missing");
            frame.contentWindow.scrollTo({
              top: heading.getBoundingClientRect().top + frame.contentWindow.scrollY
                - doc.querySelector(".site-header").offsetHeight - 8,
              behavior: "instant",
            });
            await waitForContents(frame.contentWindow,
              () => doc.querySelector('.page-contents a[aria-current="location"]')?.getAttribute("href") === `#${heading.id}`,
              "Contents current section does not follow scrolling through official instruction");
            frame.contentWindow.scrollTo({ top: 0, behavior: "instant" });
          }
          assert(primaryHighlights.some((mark) => mark.checkVisibility())
            && !root.querySelector("pre mark.study-highlight, code mark.study-highlight"),
          "Highlights must mark visible official prose, not only collapsed extras or code");
          assert(sources.length > 0 && sources.every((source) =>
            source.querySelector(".official-unit")?.textContent.trim().length > 100
            && source.querySelector(".official-unit").checkVisibility()
            && !source.closest("details")
            && Boolean(source.compareDocumentPosition(annotations) & Node.DOCUMENT_POSITION_FOLLOWING)),
          "Official instruction is missing, hidden, link-only, or placed after our notes on the lesson page");
          assert(!annotations.open
            && summary.textContent === "Extra explanation, diagrams, and practice"
            && !annotations.querySelector(".annotations-label").checkVisibility(),
          "Extra explanations must start collapsed below the official teaching");
          const tools = root.querySelector(".lesson-tools");
          const style = frame.contentWindow.getComputedStyle(tools);
          assert(tools && tools.contains(doc.querySelector(".bookmark-current"))
            && tools.contains(doc.querySelector("[data-highlight-review]"))
            && doc.querySelectorAll(".reading-tools").length === 1
            && doc.querySelectorAll(".bookmark-current").length === 1,
          "Lesson actions are not consolidated into a single toolbar");
          assert(!tools.contains(doc.querySelector("[data-learning-status]"))
            && doc.querySelector("[data-learning-status]").checkVisibility(),
          "Chapter progress should remain in the lesson header rather than consume sticky reading space");
          assert(tools.offsetHeight <= 104, "Lesson toolbar consumes more than two compact rows");
          frame.contentWindow.scrollTo({ top: 1200, behavior: "instant" });
          assert(tools.getBoundingClientRect().bottom <= doc.querySelector(".site-header").offsetHeight + tools.offsetHeight + 1,
            "Lesson toolbar does not dock below the main header");
          frame.contentWindow.scrollTo({ top: 0, behavior: "instant" });
          assert(!root.querySelector("h1 .section-bookmark") && tools.querySelector(".reading-current")?.textContent.trim()
            && !doc.querySelector(".lesson-chapter")
            && ![...root.querySelectorAll("a")].some((link) => link.textContent === "All lessons and progress"),
          "Lesson header repeats its title, Bookmark control, chapter, or redundant dashboard link");
          assert(parseFloat(style.borderTopWidth) === 0 && parseFloat(style.borderBottomWidth) === 0,
            "Lesson header still stacks unnecessary horizontal divider lines");
          for (const control of tools.querySelectorAll("button:not([hidden])")) {
            if (control.checkVisibility()) assert(control.getBoundingClientRect().height >= 44, "Lesson action is not touch-sized");
          }
        }
        if (file.startsWith("guide-") && width < 700) {
          doc.documentElement.style.fontSize = "150%";
          try { checkViewport("maximum lesson text size"); }
          finally { doc.documentElement.style.removeProperty("font-size"); }
        }
        if (file === learningConfig.lessons[0].path && width === 390) {
          assert(root.getBoundingClientRect().width >= 340, "Nested mobile gutters consume too much lesson width");
          assert(root.querySelector(".lesson-status").getBoundingClientRect().height <= 120, "Mobile progress controls waste vertical space");
          assert(root.querySelector(".official-unit").getBoundingClientRect().top + frame.contentWindow.scrollY <= 850,
            "Lesson chrome pushes the official instruction beyond the first phone screen");
        }
        if (file === "02-study-guide-full.html") {
          const lessons = [...root.querySelectorAll("h4")].filter((heading) => /^p\d+-/.test(heading.id));
          assert(lessons.length === 16, "Foundation lessons are missing");
          assert(lessons.every((heading) => doc.querySelector(`.page-contents a[href="#${heading.id}"]`)), "Foundation lessons missing from contents sidebar");
          const solutions = [...root.querySelectorAll(".lesson-annotations details")].find((detail) =>
            detail.querySelector("summary")?.textContent === "Show worked solutions after attempting the checkpoint");
          assert(!solutions.open && solutions.querySelectorAll("ol > li").length === 10, "Foundation solutions are exposed or incomplete");
          solutions.closest(".lesson-annotations").open = true;
          solutions.querySelector("summary").click();
          assert(solutions.querySelector("ol").checkVisibility(), "Foundation solutions cannot be expanded");
          const pane = doc.querySelector(".page-contents");
          const wasOpen = pane.open;
          assert(!wasOpen, "Contents must start collapsed at every width");
          pane.querySelector("summary").click();
          assert(pane.open !== wasOpen && pane.querySelector("nav").checkVisibility() === !wasOpen, "Contents pane does not toggle");
          if (width < 700) {
            doc.documentElement.style.fontSize = "150%";
            try {
              const rootSize = parseFloat(frame.contentWindow.getComputedStyle(doc.documentElement).fontSize);
              assert(parseFloat(frame.contentWindow.getComputedStyle(doc.body).fontSize) >= rootSize * 1.0625,
                "Mobile reading text ignores enlarged browser text settings");
              checkViewport("maximum text size");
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
  async function checkReadingResume() {
    const page = "guide-12-containerized-azure-app-service-c3.html";
    const html = await load(page);
    const settle = () => new Promise((resolve) => setTimeout(resolve, 350));
    const boundary = (doc) => {
      const tools = doc.querySelector(".reading-tools");
      return doc.querySelector(".site-header").offsetHeight
        + (doc.defaultView.getComputedStyle(tools).position === "sticky" ? tools.offsetHeight : 0) + 24;
    };
    const protectedSaves = [[themeKey, "dark"], [learningKey, JSON.stringify({ schema: 1, completed: [], lastLesson: null, highlights: true })],
      ["ai200.practice.v1:untouched", "unchanged attempt"]];
    for (const [width, size] of [[390, "100"], [1280, "100"], [390, "150"]]) {
      const seeds = [...protectedSaves, [textSizeKey, size]];
      const frame = await mount(html, { width, seeds });
      let snapshot, targetId, anchorId;
      try {
        await settle();
        const doc = frame.contentDocument, win = frame.contentWindow;
        const retained = protectedSaves.map(([key]) => [key, win.__store.get(key)]);
        const headings = [...doc.querySelectorAll(".official-heading[id]")].filter((heading) => heading.checkVisibility());
        const target = headings[Math.floor(headings.length / 2)];
        const next = headings[headings.indexOf(target) + 1];
        targetId = target.id;
        anchorId = headings[0].id;
        const top = target.getBoundingClientRect().top + win.scrollY;
        const bottom = next.getBoundingClientRect().top + win.scrollY;
        win.scrollTo({ top: top + .42 * (bottom - top) - boundary(doc), behavior: "instant" });
        await settle();
        snapshot = win.__store.get(readingKey);
        const position = JSON.parse(snapshot).positions[page];
        assert(position.section === targetId && Math.abs(position.fraction - .42) < .004,
          `${width}px/${size}%: automatic saving missed the current official section or exact spot`);
        assert(retained.every(([key, value]) => win.__store.get(key) === value),
          "Reading resume changed another saved feature");
      } finally { frame.remove(); }
      for (const [navigationType, hash] of [["navigate", ""], ["reload", anchorId], ["navigate", anchorId]]) {
        const restored = await mount(html, { width, seeds, seed: [readingKey, snapshot], hash, navigationType });
        try {
          await settle();
          const doc = restored.contentDocument, win = restored.contentWindow;
          const explicit = navigationType === "navigate" && hash;
          const heading = doc.getElementById(explicit ? anchorId : targetId);
          if (explicit) {
            const offset = parseFloat(win.getComputedStyle(heading).scrollMarginTop)
              + parseFloat(win.getComputedStyle(doc.documentElement).scrollPaddingTop);
            assert(heading.getBoundingClientRect().top >= 0
              && heading.getBoundingClientRect().top <= offset + 4
              && doc.activeElement !== doc.getElementById(targetId),
              "Automatic resume overrode a deliberate official-section link");
          } else {
            const headings = [...doc.querySelectorAll("article h1[id], article h2[id], article h3[id], article h4[id], article [role='heading'][id]")]
              .filter((entry) => entry.checkVisibility() && !entry.closest("dialog, [data-annotation-tools]"));
            const next = headings[headings.indexOf(heading) + 1];
            const top = heading.getBoundingClientRect().top + win.scrollY;
            const bottom = (next || doc.querySelector("article")).getBoundingClientRect()[next ? "top" : "bottom"] + win.scrollY;
            assert(Math.abs(win.scrollY - (top + .42 * (bottom - top) - boundary(doc))) < 4
              && doc.activeElement === heading,
            `${width}px/${size}%: returning or refreshing lost the saved point`);
          }
          assert(doc.querySelector(".study-notice").hidden && win.__errors.length === 0,
            "Reading resume displayed an intrusive notice or caused a browser error");
        } finally { restored.remove(); }
      }
      for (const y of [0, 850]) {
        const returned = await mount(html, { width, seeds, seed: [readingKey, snapshot], navigationType: "back_forward",
          historyEntry: { page, hash: "", section: anchorId, y } });
        try {
          await settle();
          assert(Math.abs(returned.contentWindow.scrollY - y) < 2, "Back ignored the history entry's position.");
          assert(returned.contentWindow.__store.get(readingKey) === snapshot,
            "Restoring a history entry unnecessarily overwrote saved reading progress.");
        } finally { returned.remove(); }
      }
      const legacyHeading = [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("article h1[id], article h2[id], article h3[id], article h4[id]")]
        .find((heading) => !heading.closest("dialog, [data-annotation-tools]"));
      const legacy = { schema: 1, bookmarks: [], lastPage: page, positions: { [page]: {
        section: legacyHeading.id, label: legacyHeading.textContent.trim(), fraction: .42, atTop: false, updatedAt: 1,
      } } };
      const compatible = await mount(html, { width, seeds, seed: [readingKey, JSON.stringify(legacy)] });
      try {
        await settle();
        const doc = compatible.contentDocument, win = compatible.contentWindow;
        const heading = doc.getElementById(legacyHeading.id);
        const headings = [...doc.querySelectorAll("article h1[id], article h2[id], article h3[id], article h4[id]")]
          .filter((entry) => entry.checkVisibility() && !entry.closest("dialog, [data-annotation-tools]"));
        const next = headings[headings.indexOf(heading) + 1];
        const top = heading.getBoundingClientRect().top + win.scrollY;
        const bottom = (next || doc.querySelector("article")).getBoundingClientRect()[next ? "top" : "bottom"] + win.scrollY;
        assert(Math.abs(win.scrollY - (top + .42 * (bottom - top) - boundary(doc))) < 4,
          `${width}px/${size}%: existing position restored to ${win.scrollY}px instead of ${top + .42 * (bottom - top) - boundary(doc)}px`);
      } finally { compatible.remove(); }
      for (const storage of ["read-denied", "write-denied"]) {
        const denied = await mount(html, { width, seeds, storage, seed: [readingKey, snapshot] });
        try {
          await settle();
          assert(denied.contentWindow.__store.get(readingKey) === snapshot
            && !denied.contentDocument.querySelector(".study-notice").hidden
            && denied.contentDocument.querySelector(".study-notice").textContent.includes("could not save or access"),
          "Storage failure lost a reading position or was not reported");
        } finally { denied.remove(); }
      }
    }
  }

  async function checkReadingLibrary() {
    const pointHeading = "p12-complete-local-api-and-client";
    const guideName = "02-study-guide-full.html";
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
      const notice = doc.querySelector(".study-notice");
      const countdown = notice.querySelector(".notice-countdown");
      const firstCountdown = countdown.getAnimations()[0];
      const banner = notice.getBoundingClientRect();
      assert(!notice.hidden && notice.getAttribute("role") === "status"
        && countdown.getAttribute("aria-hidden") === "true"
        && firstCountdown.effect.getTiming().duration === 3000,
      "Reading notification lacks its three-second decorative countdown");
      assert(banner.left === 0 && banner.right === doc.documentElement.clientWidth
        && win.getComputedStyle(notice).borderRadius === "0px"
        && win.getComputedStyle(notice).boxShadow === "none",
      "Reading notification still looks like a floating card");
      notice.dispatchEvent(new win.Event("pointerenter"));
      assert(firstCountdown.playState === "paused", "Hover does not pause notification dismissal");
      firstCountdown.currentTime = 1500;
      assert(Math.abs(countdown.getBoundingClientRect().width / banner.width - .5) < .02,
        "Notification countdown does not visually show its remaining time");
      notice.dispatchEvent(new win.Event("pointerleave"));
      assert(firstCountdown.playState === "running", "Leaving the notification does not resume its countdown");
      notice.querySelector("button").focus();
      notice.dispatchEvent(new win.FocusEvent("focusin"));
      assert(firstCountdown.playState === "paused", "Keyboard focus does not pause notification dismissal");
      notice.querySelector("button").blur();
      notice.dispatchEvent(new win.FocusEvent("focusout"));
      assert(firstCountdown.playState === "running", "Moving focus away does not resume the notification");
      button.click();
      assert(JSON.parse(win.__store.get(readingKey)).bookmarks.length === 0, "Bookmark did not toggle off");
      const replacementCountdown = countdown.getAnimations()[0];
      assert(firstCountdown.playState === "idle" && replacementCountdown !== firstCountdown
        && replacementCountdown.currentTime === 0, "A new notification does not restart its countdown");
      replacementCountdown.pause();
      replacementCountdown.currentTime = 2999;
      assert(!notice.hidden, "Notification disappeared before its countdown ended");
      replacementCountdown.finish();
      await new Promise((resolve) => setTimeout(resolve, 100));
      assert(notice.hidden, "Notification did not hide when its countdown ended");
      button.click();
      notice.querySelector("button").click();
      assert(notice.hidden && countdown.getAnimations().length === 0, "Dismissing a notification left its countdown running");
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
      openSaved(doc);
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
      assert(doc.activeElement === doc.querySelector(".site-menu-toggle"), "Closing Saved lost focus");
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
      assert(doc.querySelector(".study-notice").hidden, "Automatic reading resume displayed an intrusive banner");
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
    const readingHome = await mount(await load("02-study-guide.html"), { width: 320, seed: [readingKey, readingSnapshot] });
    try {
      const doc = readingHome.contentDocument;
      openSaved(doc);
      const dialog = doc.querySelector(".study-saved-dialog");
      assert(dialog.querySelector("h2").textContent === "Bookmarks"
        && !dialog.textContent.includes("Continue reading")
        && !dialog.querySelector('a[href*="resume=1"]'),
      "Bookmarks offers reading history");
      dialog.close();
      assert(doc.querySelector("[data-continue-learning]").checkVisibility(), "The Guide lost Continue learning");
    } finally { readingHome.remove(); }
    const removable = JSON.parse(readingSnapshot);
    removable.positions["03-lab-workbook.html"] = {
      section: "l0-build-the-developer-foundation", label: "L0 - Build the developer foundation",
      fraction: 0, atTop: true, updatedAt: 1,
    };
    const protectedSaves = [
      [originals[0][0], "existing exam attempt"],
      [learningKey, JSON.stringify({ schema: 1, completed: [], lastLesson: null, highlights: true })],
      [themeKey, "light"],
    ];
    let removedSnapshot;
    const removalHome = await mount(await load("02-study-guide.html"), {
      width: 320, seeds: [[readingKey, JSON.stringify(removable)], ...protectedSaves],
    });
    try {
      const doc = removalHome.contentDocument;
      const win = removalHome.contentWindow;
      openSaved(doc);
      const dialog = doc.querySelector(".study-saved-dialog");
      const close = dialog.querySelector('[data-reading-action="close"]');
      assert(close.querySelector("svg") && close.getAttribute("aria-label") === "Close bookmarks"
        && close.getBoundingClientRect().width >= 44, "Modal close is not an accessible, touch-sized X control");
      const bookmarkRows = () => [...dialog.querySelectorAll(".saved-bookmark-row")];
      const count = removable.bookmarks.length;
      assert(count > 0 && bookmarkRows().length === count
        && dialog.querySelectorAll(".saved-entry").length === count,
      "The dialog shows automatically tracked reading positions instead of only bookmarks");
      win.__storageMode = "write-denied";
      bookmarkRows()[0].querySelector(".saved-remove").click();
      await tick();
      assert(win.__store.get(readingKey) === JSON.stringify(removable) && bookmarkRows().length === count
        && !dialog.querySelector(".saved-issue").hidden
        && doc.activeElement === dialog.querySelector('[data-reading-action="retry"]'),
      "Failed bookmark removal hid the item, storage error, or keyboard recovery");
      win.__storageMode = "ok";
      dialog.querySelector('[data-reading-action="retry"]').click();
      await tick();
      const control = bookmarkRows()[0].querySelector(".saved-remove");
      assert(control.getBoundingClientRect().width >= 44 && control.getBoundingClientRect().height >= 44,
        "Bookmark remove target is too small");
      control.click();
      await tick();
      const next = JSON.parse(win.__store.get(readingKey));
      assert((doc.activeElement.matches(".saved-remove") || doc.activeElement === close)
        && dialog.querySelector("[data-saved-status]").textContent.includes("Removed"),
        "Removing an item lost keyboard focus or its accessible confirmation");
      assert(next.bookmarks.length === count - 1 && JSON.stringify(next.positions) === JSON.stringify(removable.positions)
        && next.lastPage === removable.lastPage
        && protectedSaves.every(([key, value]) => win.__store.get(key) === value),
      "Bookmark removal changed another saved feature");
      assert(dialog.scrollWidth <= dialog.clientWidth + 1, "Bookmark removal controls overflow on small phones");
      removedSnapshot = win.__store.get(readingKey);
    } finally { removalHome.remove(); }
    const removedHome = await mount(await load("02-study-guide.html"), { seed: [readingKey, removedSnapshot] });
    try {
      const doc = removedHome.contentDocument;
      openSaved(doc);
      const persisted = JSON.parse(removedSnapshot);
      assert(doc.querySelectorAll(".saved-bookmark-row").length === persisted.bookmarks.length
        && !doc.querySelector("[data-reading-history]")
        && removedHome.contentWindow.__store.get(readingKey) === removedSnapshot,
      "Reloading changed saved bookmarks or reading positions");
    } finally { removedHome.remove(); }
    const numberedLesson = learningConfig.lessons.find((entry) => entry.id === "11-azure-container-registry-and-acr-tasks-c1-c2");
    const numberedEntries = [
      { page: "02-study-guide.html", section: numberedLesson.id,
        label: "1.1 Azure Container Registry and ACR Tasks - C1, C2", prefix: "2.1 " },
      { page: "guide-46-a-reusable-troubleshooting-method.html", section: "46-a-reusable-troubleshooting-method",
        label: "4.6 A reusable troubleshooting method", prefix: "5.6 " },
      { page: guideName, section: "0-developer-foundation", label: "0. Developer foundation", prefix: "1. " },
    ];
    const numberedReading = JSON.stringify({
      schema: 1,
      bookmarks: numberedEntries.map(({ page, section, label }, index) => ({ page, section, label, createdAt: index })),
      positions: Object.fromEntries(numberedEntries.map(({ page, section, label }, index) =>
        [page, { section, label, fraction: .42, atTop: false, updatedAt: index }])),
      lastPage: "guide-46-a-reusable-troubleshooting-method.html",
    });
    const numberedLearning = JSON.stringify({
      schema: 1, completed: [numberedLesson.id], lastLesson: numberedLesson.id, highlights: true,
    });
    const numberedHome = await mount(await load("02-study-guide.html"), {
      width: 390, seeds: [[readingKey, numberedReading], [learningKey, numberedLearning],
        ...protectedSaves.filter(([key]) => key !== learningKey)],
    });
    try {
      const doc = numberedHome.contentDocument;
      const win = numberedHome.contentWindow;
      assert(doc.querySelector("[data-overall-progress]").textContent.includes("1 of 36"),
        "Renumbering did not retain existing lesson completion");
      openSaved(doc);
      const dialog = doc.querySelector(".study-saved-dialog");
      const rows = [...dialog.querySelectorAll(".saved-bookmark-row")];
      assert(rows.length === numberedEntries.length, "Renumbering lost a previously saved bookmark");
      for (const entry of numberedEntries) {
        const target = entry.page === "02-study-guide.html" ? numberedLesson.path : entry.page;
        const row = rows.find((element) => element.querySelector("a").getAttribute("href") === `${target}#${entry.section}`);
        assert(row?.querySelector("strong").textContent.startsWith(entry.prefix)
          && row.querySelector(".saved-remove").getAttribute("aria-label").includes(entry.prefix),
        "A bookmark label, accessible removal name, or published section link uses stale numbering");
      }
      assert(win.__store.get(readingKey) === numberedReading && win.__store.get(learningKey) === numberedLearning
        && protectedSaves.filter(([key]) => key !== learningKey).every(([key, value]) => win.__store.get(key) === value),
      "Refreshing saved labels rewrote reading, completion, theme, or exam data");
      assert(win.__errors.length === 0, win.__errors.join("; "));
    } finally { numberedHome.remove(); }
    const lesson = learningConfig.lessons[0];
    const oldGuide = "02-study-guide.html";
    const rootSection = new DOMParser().parseFromString(guide, "text/html").querySelector("article h1").id;
    const point = { section: lesson.id, label: lesson.title, fraction: .42, atTop: false, updatedAt: 2 };
    const duplicateReading = JSON.stringify({
      schema: 1,
      bookmarks: [
        { page: oldGuide, section: rootSection, label: "AI-200 study guide", createdAt: 0 },
        { page: guideName, section: rootSection, label: "AI-200 study guide", createdAt: 1 },
        ...[oldGuide, guideName, lesson.path, oldGuide, "03-lab-workbook.html"]
          .map((page) => ({ page, section: lesson.id, label: lesson.title, createdAt: 2 })),
      ],
      positions: {
        [oldGuide]: { ...point, section: rootSection, updatedAt: 1 },
        [guideName]: { ...point, section: rootSection, fraction: .6, updatedAt: 3 },
        [lesson.path]: point,
        "03-lab-workbook.html": { ...point, updatedAt: 0 },
      },
      lastPage: oldGuide,
    });
    const duplicates = await mount(await load("02-study-guide.html"), {
      width: 320, storage: "write-denied", seeds: [[readingKey, duplicateReading], ...protectedSaves],
    });
    try {
      const doc = duplicates.contentDocument;
      const win = duplicates.contentWindow;
      openSaved(doc);
      const dialog = doc.querySelector(".study-saved-dialog");
      assert(dialog.querySelectorAll(".saved-bookmark-row").length === 3
        && !dialog.querySelector(".saved-issue").hidden && win.__store.get(readingKey) === duplicateReading,
      "Duplicate cleanup lost entries, hid storage failure, or treated valid duplicates as damaged data");
      win.__storageMode = "ok";
      dialog.querySelector('[data-reading-action="retry"]').click();
      let saved = JSON.parse(win.__store.get(readingKey));
      assert(Object.keys(saved.positions).length === 3 && saved.bookmarks.length === 3
        && saved.lastPage === guideName && saved.positions[guideName].fraction === .6,
      "Cleanup did not retain the newest guide position and distinct saved content");
      win.__store.set(readingKey, duplicateReading);
      win.dispatchEvent(new win.StorageEvent("storage", { key: readingKey }));
      saved = JSON.parse(win.__store.get(readingKey));
      assert(saved.bookmarks.length === 3 && Object.keys(saved.positions).length === 3,
        "Cross-tab duplicates were not automatically cleaned and persisted");
      saved.positions[oldGuide] = { ...point, updatedAt: 10 };
      saved.lastPage = oldGuide;
      win.__store.set(readingKey, JSON.stringify(saved));
      win.dispatchEvent(new win.StorageEvent("storage", { key: readingKey }));
      saved = JSON.parse(win.__store.get(readingKey));
      assert(!saved.positions[oldGuide] && saved.positions[lesson.path]?.updatedAt === 10
        && saved.positions[guideName] && saved.positions["03-lab-workbook.html"],
      "Updating a stale alias lost its newer equivalent or erased unrelated history");
      saved.bookmarks.push({ page: guideName, section: lesson.id, label: lesson.title, createdAt: 9 });
      win.__store.set(readingKey, JSON.stringify(saved));
      [...dialog.querySelectorAll(".saved-bookmark-row")]
        .find((entry) => entry.querySelector("a").getAttribute("href") === `${lesson.path}#${lesson.id}`)
        .querySelector(".saved-remove").click();
      saved = JSON.parse(win.__store.get(readingKey));
      assert(saved.bookmarks.length === 2 && doc.querySelector(".saved-count").textContent === "2"
        && saved.positions[lesson.path]?.updatedAt === 10
        && protectedSaves.every(([key, value]) => win.__store.get(key) === value),
      "Removing equivalent bookmarks left a duplicate, wrong count, or changed another saved feature");
      assert(win.__errors.length === 0, win.__errors.join("; "));
    } finally { duplicates.remove(); }
    {
      const frame = await mount(guide, { width: 390, seed: [readingKey, readingSnapshot] });
      try {
        await tick(); await tick();
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        const next = JSON.parse(win.__store.get(readingKey));
        delete next.positions[guideName];
        next.lastPage = null;
        win.__store.set(readingKey, JSON.stringify(next));
        win.dispatchEvent(new win.StorageEvent("storage", { key: readingKey }));
        const target = doc.querySelector('h4[id^="p13-"]');
        target.scrollIntoView({ behavior: "instant", block: "start" });
        doc.querySelector(".bookmark-current").click();
        win.dispatchEvent(new win.Event("pagehide"));
        const saved = JSON.parse(win.__store.get(readingKey));
        assert(!saved.positions[guideName] && saved.bookmarks.some((entry) => entry.section === target.id),
          "Removed history was immediately recreated or toolbar Bookmark stopped following the current section");
      } finally { frame.remove(); }
    }
    for (const storage of ["read-denied", "write-denied"]) {
      const frame = await mount(guide, { width: 320, storage });
      try {
        await tick(); await tick();
        const doc = frame.contentDocument;
        const button = doc.querySelector(".section-bookmark");
        if (!button.disabled) button.click();
        assert(doc.querySelector('.study-notice[role="alert"]').checkVisibility(), "Reading storage failure was hidden");
        assert(doc.querySelector(".notice-countdown").hidden
          && doc.querySelector(".notice-countdown").getAnimations().length === 0,
        "An actionable storage error must not have an auto-dismiss countdown");
        assert(button.disabled, "Unsavable bookmarks still appear interactive");
        openSaved(doc);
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
      openSaved(doc);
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
      openSaved(landscape.contentDocument);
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
  await checkReadingResume();
  async function checkLearning() {
    const [first, second] = learningConfig.lessons;
    const firstHTML = await load(first.path);
    let snapshot;
    const frame = await mount(firstHTML, { width: 390 });
    try {
      await tick(); await tick();
      const doc = frame.contentDocument;
      const win = frame.contentWindow;
      const complete = doc.querySelector("[data-complete-lesson]");
      const highlight = doc.querySelector("[data-highlight-review]");
      const code = doc.querySelector("pre code").textContent;
      const mark = doc.querySelector("mark.study-highlight");
      assert(highlight.textContent === "Highlights" && !highlight.hasAttribute("aria-pressed")
        && highlight.getAttribute("aria-haspopup") === "dialog",
        "Highlights must be a dialog action, not a visibility toggle");
      assert(mark && mark.closest(".official-unit") && mark.checkVisibility()
        && !doc.querySelector(".lesson-annotations").open
        && win.getComputedStyle(mark).backgroundColor !== "rgba(0, 0, 0, 0)",
      "A visible official key point must be highlighted while extra explanations remain closed");
      for (const sheet of doc.styleSheets) {
        for (const rule of sheet.cssRules) {
          if (!rule.media?.mediaText.includes("prefers-color-scheme: dark")) continue;
          const original = rule.media.mediaText;
          for (const mode of ["not all", "all"]) {
            rule.media.mediaText = mode;
            // Finish theme transitions before measuring the rendered colors.
            win.getComputedStyle(complete).backgroundColor;
            await new Promise((resolve) => setTimeout(resolve, 160));
            const checks = [];
            const contrast = (foreground, background, label, minimum = 4.5) => {
              const ratio = contrastRatio(foreground, background);
              assert(ratio >= minimum, `${mode === "all" ? "Dark" : "Light"} ${label} contrast is ${ratio.toFixed(2)}:1, below ${minimum}:1`);
              checks.push({ label, ratio, minimum });
            };
            const style = (element) => win.getComputedStyle(element);
            for (const [element, background, label] of [
              [doc.body, style(doc.body).backgroundColor, "reading text"],
              [doc.querySelector(".lesson-context"), style(doc.body).backgroundColor, "secondary text"],
              [mark, style(mark).backgroundColor, "highlighter"],
              [complete, style(complete).backgroundColor, "primary button"],
              [doc.querySelector(".menu-exams"), style(doc.querySelector(".site-header")).backgroundColor, "Exams menu action"],
              [highlight, style(highlight).backgroundColor, "secondary button"],
              [doc.querySelector('.site-header [aria-current="page"]'), style(doc.querySelector('.site-header [aria-current="page"]')).backgroundColor, "selected navigation"],
            ]) {
              contrast(style(element).color, background, label);
            }
            const tokens = style(doc.documentElement);
            const token = (name) => tokens.getPropertyValue(`--${name}`).trim();
            for (const [foreground, background, minimum] of [
              ["text", "background", 7], ["text", "surface", 7], ["text", "accent-soft"],
              ["muted", "soft"], ["accent", "surface"], ["accent", "accent-soft"],
              ["accent", "background"], ["primary-text", "primary-bg"],
              ["highlight-text", "highlight-bg"], ["completion-text", "completion-bg"],
              ["emphasis", "emphasis-soft"], ["success", "soft"], ["warning", "soft"],
              ["danger", "danger-soft"], ["text", "danger-soft"],
              ["syntax-keyword", "code"], ["syntax-string", "code"], ["syntax-comment", "code"],
              ["syntax-number", "code"], ["syntax-function", "code"], ["syntax-type", "code"], ["syntax-variable", "code"],
            ]) {
              contrast(token(foreground), token(background), `${foreground}/${background}`, minimum);
            }
            contrast(token("primary-bg"), token("border"), "progress fill/track", 3);
            const textChecks = checks.slice(0, -1);
            paletteContrasts.push({
              theme: mode === "all" ? "dark" : "light", checkedPairs: checks.length,
              minimumTextRatio: Number(Math.min(...textChecks.map((entry) => entry.ratio)).toFixed(2)),
              progressRatio: Number(checks.at(-1).ratio.toFixed(2)),
            });
          }
          rule.media.mediaText = original;
        }
        for (const rule of sheet.cssRules) {
          if (!rule.media?.mediaText.includes("prefers-reduced-motion")) continue;
          const original = rule.media.mediaText;
          rule.media.mediaText = "all";
          assert(win.getComputedStyle(doc.documentElement).scrollBehavior === "auto"
            && win.getComputedStyle(highlight).transitionDuration.split(",").every((duration) => parseFloat(duration) === 0),
          "Reduced-motion mode retains decorative transitions or smooth scrolling");
          rule.media.mediaText = original;
        }
      }
      assert(paletteContrasts.length === 2, "Both light and dark palettes must be checked");
      const mediaRules = Array.from(doc.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules)).filter((rule) => rule.media);
      const darkRule = mediaRules.find((rule) => rule.media.mediaText.includes("prefers-color-scheme: dark"));
      const printRule = mediaRules.find((rule) => rule.media.mediaText === "print");
      assert(darkRule && printRule, "Dark and print styles are required");
      const originalDark = darkRule.media.mediaText;
      const originalPrint = printRule.media.mediaText;
      try {
        darkRule.media.mediaText = "all";
        printRule.media.mediaText = "all";
        const printedMark = win.getComputedStyle(mark);
        assert(luminance(printedMark.backgroundColor) > .75 && luminance(printedMark.color) < .1
          && luminance(win.getComputedStyle(doc.body).backgroundColor) > .95,
        "Printing with a dark theme must retain light paper and readable highlighter text");
      } finally {
        darkRule.media.mediaText = originalDark;
        printRule.media.mediaText = originalPrint;
      }
      assert(doc.querySelector(".page-nav .previous").getAttribute("href") === "02-study-guide.html"
        && doc.querySelector(".page-nav .next").getAttribute("href") === second.path, "Lesson navigation skips its neighbor");
      win.scrollTo({ top: doc.body.scrollHeight, behavior: "instant" });
      win.dispatchEvent(new win.Event("pagehide"));
      assert(JSON.parse(win.__store.get(learningKey)).completed.length === 0, "Reading automatically completed a lesson");
      highlight.click();
      assert(doc.querySelector("[data-personal-dialog]").open
        && highlight.textContent === "Highlights" && !highlight.hasAttribute("aria-pressed")
        && win.getComputedStyle(mark).backgroundColor !== "rgba(0, 0, 0, 0)"
        && doc.querySelector("pre code").textContent === code && highlight.querySelector('svg[aria-hidden="true"]'),
      "Opening Highlights changed code, removed its icon, or hid the highlighter");
      doc.querySelector("[data-close-personal]").click();
      complete.click();
      assert(JSON.parse(win.__store.get(learningKey)).completed.includes(first.id)
        && complete.getAttribute("aria-pressed") === "true"
        && complete.querySelector('svg[aria-hidden="true"]')
        && doc.querySelector("[data-learning-status]").textContent.includes("Chapter 1/17 complete"), "Completion was not saved and announced or lost its icon");
      snapshot = win.__store.get(learningKey);
      const newer = { ...JSON.parse(snapshot), completed: [second.id] };
      win.__store.set(learningKey, JSON.stringify(newer));
      complete.click();
      assert(JSON.parse(win.__store.get(learningKey)).completed.length === 2, "Completion overwrote a newer tab's progress");
      win.__store.set(learningKey, JSON.stringify(newer));
      win.dispatchEvent(new win.StorageEvent("storage", { key: learningKey }));
      assert(complete.getAttribute("aria-pressed") === "false", "Another tab's completion update was ignored");
      assert(win.__errors.length === 0, win.__errors.join("; "));
    } finally { frame.remove(); }
    const reloaded = await mount(firstHTML, { seed: [learningKey, snapshot] });
    try {
      const doc = reloaded.contentDocument;
      assert(!doc.documentElement.classList.contains("highlights-off")
        && doc.querySelector("[data-highlight-review]").textContent === "Highlights"
        && !doc.querySelector("[data-highlight-review]").hasAttribute("aria-pressed")
        && doc.querySelector("[data-complete-lesson]").getAttribute("aria-pressed") === "true",
      "Reload lost completion or incorrectly restored the retired highlighting toggle");
      doc.querySelector("[data-complete-lesson]").click();
      assert(JSON.parse(reloaded.contentWindow.__store.get(learningKey)).completed.length === 0, "Completion cannot be reversed");
    } finally { reloaded.remove(); }
    const dashboard = await mount(hub, { seed: [learningKey, snapshot], width: 320 });
    try {
      const doc = dashboard.contentDocument;
      assert(doc.querySelector("[data-overall-progress]").textContent.includes("1 of 36")
        && doc.querySelector('[data-learning-track="python"] [data-group-progress]').textContent.includes("1 of 16")
        && doc.querySelector('[data-learning-track="azure"] [data-group-progress]').textContent.includes("0 of 20")
        && doc.querySelector("[data-continue-learning]").getAttribute("href") === second.path,
      "Dashboard totals or continue-learning destination disagree");
      assert(doc.querySelector(`[data-lesson-badge="${first.id}"]`).textContent === "Complete", "Lesson card omitted completion");
      const azure = learningConfig.lessons.find((lesson) => lesson.id === "relational-and-container-basics");
      const updated = { ...JSON.parse(snapshot), completed: [azure.id] };
      dashboard.contentWindow.__store.set(learningKey, JSON.stringify(updated));
      dashboard.contentWindow.dispatchEvent(new dashboard.contentWindow.StorageEvent("storage", { key: learningKey }));
      assert(doc.querySelector('[data-learning-track="python"] [data-group-progress]').textContent.includes("0 of 16")
        && doc.querySelector('[data-learning-track="azure"] [data-group-progress]').textContent.includes("1 of 20"),
      "Cross-tab progress puts Azure foundations into Python or fails to refresh the track summaries");
    } finally { dashboard.remove(); }
    const allComplete = { ...JSON.parse(snapshot), completed: learningConfig.lessons.map((lesson) => lesson.id) };
    const completedDashboard = await mount(hub, { seed: [learningKey, JSON.stringify(allComplete)] });
    try {
      assert(completedDashboard.contentDocument.querySelector("[data-overall-progress]").textContent.includes("(100%)")
        && completedDashboard.contentDocument.querySelector("[data-continue-learning]").textContent.startsWith("Review:"),
      "All-complete learning dashboard offers the wrong action");
    } finally { completedDashboard.remove(); }
    for (const storage of ["read-denied", "write-denied"]) {
      const blocked = await mount(firstHTML, { storage });
      try {
        const doc = blocked.contentDocument;
        assert(doc.querySelector("[data-complete-lesson]").disabled
          && doc.querySelector(".learning-issue").checkVisibility()
          && doc.querySelector("[data-learning-status]").textContent.includes("unavailable"), "Learning storage failure looks like saved progress");
        blocked.contentWindow.__storageMode = "ok";
        doc.querySelector("[data-learning-retry]").click();
        assert(!doc.querySelector("[data-complete-lesson]").disabled
          && !doc.querySelector(".learning-issue").checkVisibility(), "Learning storage retry did not recover");
      } finally { blocked.remove(); }
    }
    const damaged = await mount(firstHTML, { seeds: [[learningKey, "{"], [originals[0][0], "existing-exam"]] });
    try {
      await tick(); await tick();
      const doc = damaged.contentDocument;
      const store = damaged.contentWindow.__store;
      const reading = store.get(readingKey);
      assert(store.get(learningKey) === "{", "Damaged learning progress was silently replaced");
      doc.querySelector("[data-learning-reset]").click();
      assert(store.get(learningKey) === "{" && doc.querySelector("[data-learning-confirm]").checkVisibility(), "Learning reset lacks confirmation");
      doc.querySelector("[data-learning-cancel-reset]").click();
      assert(store.get(learningKey) === "{", "Cancelled reset changed learning progress");
      doc.querySelector("[data-learning-reset]").click();
      doc.querySelector("[data-learning-confirm-reset]").click();
      assert(JSON.parse(store.get(learningKey)).completed.length === 0
        && store.get(readingKey) === reading && store.get(originals[0][0]) === "existing-exam",
      "Learning recovery changed bookmarks or exams");
      assert(doc.activeElement === doc.querySelector("[data-complete-lesson]"), "Learning reset lost keyboard focus");
    } finally { damaged.remove(); }
    const oldPosition = {
      section: first.id, label: first.title, fraction: .42, atTop: false, updatedAt: 1,
    };
    const oldReading = JSON.stringify({
      schema: 1, bookmarks: [{ page: "02-study-guide.html", section: first.id, label: first.title, createdAt: 1 }],
      positions: { "02-study-guide.html": oldPosition }, lastPage: "02-study-guide.html",
    });
    const legacy = await mount(firstHTML, { seed: [readingKey, oldReading], width: 390 });
    try {
      await tick(); await tick();
      const doc = legacy.contentDocument;
      const win = legacy.contentWindow;
      const heading = doc.getElementById(first.id);
      const offset = doc.querySelector(".site-header").offsetHeight + doc.querySelector(".reading-tools").offsetHeight + 24;
      const expected = heading.getBoundingClientRect().top + win.scrollY
        + .42 * (doc.querySelector("article").getBoundingClientRect().bottom - heading.getBoundingClientRect().top) - offset;
      assert(Math.abs(win.scrollY - expected) < 4 && doc.activeElement === heading, "Legacy fractional position was not restored in its lesson");
      const bookmark = doc.querySelector(".bookmark-current");
      assert(bookmark.getAttribute("aria-pressed") === "true", "Legacy bookmark is not selected on the new lesson");
      openSaved(doc);
      assert(doc.querySelector(".saved-bookmark-row a").getAttribute("href") === `${first.path}#${first.id}`, "Old Saved link still points to the long guide");
      doc.querySelector('[data-reading-action="close"]').click();
      bookmark.click();
      assert(JSON.parse(win.__store.get(readingKey)).bookmarks.length === 0, "Legacy bookmark could not be removed from its lesson");
      assert(win.__errors.length === 0, win.__errors.join("; "));
    } finally { legacy.remove(); }
    const fullAlias = await mount(firstHTML, {
      width: 390, seed: [readingKey, JSON.stringify({
        schema: 1, bookmarks: [{ ...JSON.parse(oldReading).bookmarks[0], page: "02-study-guide-full.html" }],
        positions: { "02-study-guide-full.html": oldPosition }, lastPage: "02-study-guide-full.html",
      })],
    });
    try {
      await tick(); await tick();
      const doc = fullAlias.contentDocument;
      const win = fullAlias.contentWindow;
      let saved = JSON.parse(win.__store.get(readingKey));
      assert(Object.keys(saved.positions).length === 1 && saved.positions[first.path]
        && Math.abs(saved.positions[first.path].fraction - .42) < .002
        && doc.querySelector(".bookmark-current").getAttribute("aria-pressed") === "true",
      "A lesson duplicated or failed to restore the full reference's saved content");
      saved.positions["02-study-guide-full.html"] = saved.positions[first.path];
      saved.lastPage = "02-study-guide-full.html";
      win.__store.set(readingKey, JSON.stringify(saved));
      win.dispatchEvent(new win.StorageEvent("storage", { key: readingKey }));
      win.scrollTo({ top: 0, behavior: "instant" });
      win.dispatchEvent(new win.Event("pagehide"));
      saved = JSON.parse(win.__store.get(readingKey));
      assert(saved.positions[first.path]?.atTop && Object.keys(saved.positions).length === 1,
        "Merging a cross-tab alias incorrectly suppressed further reading updates");
      saved.positions["02-study-guide-full.html"] = saved.positions[first.path];
      saved.lastPage = "02-study-guide-full.html";
      win.__store.set(readingKey, JSON.stringify(saved));
      win.dispatchEvent(new win.StorageEvent("storage", { key: readingKey }));
      openSaved(doc);
      assert(doc.querySelectorAll(".saved-entry").length === 1, "The equivalent reading position appeared alongside its bookmark");
      doc.querySelector(".saved-bookmark-row .saved-remove").click();
      doc.querySelector('[data-reading-action="close"]').click();
      win.dispatchEvent(new win.Event("pagehide"));
      saved = JSON.parse(win.__store.get(readingKey));
      assert(Object.keys(saved.positions).length === 1 && saved.positions[first.path] && saved.bookmarks.length === 0,
        "Removing an equivalent bookmark also removed its reading position");
    } finally { fullAlias.remove(); }
    const legacyDashboard = await mount(hub, { seed: [readingKey, oldReading] });
    try {
      await tick(); await tick();
      assert(legacyDashboard.contentWindow.__store.get(readingKey) === oldReading, "Dashboard overwrote the old guide reading position");
    } finally { legacyDashboard.remove(); }
    const introId = new DOMParser().parseFromString(guide, "text/html").querySelector("article h2").id;
    const introReading = JSON.stringify({
      schema: 1, bookmarks: [],
      positions: { "02-study-guide.html": { ...oldPosition, section: introId } }, lastPage: "02-study-guide.html",
    });
    const legacyIntro = await mount(guide, { seed: [readingKey, introReading], width: 390 });
    try {
      await tick(); await tick();
      const doc = legacyIntro.contentDocument;
      const win = legacyIntro.contentWindow;
      const heading = doc.getElementById(introId);
      const next = doc.getElementById("python-and-api-fluency");
      const offset = doc.querySelector(".site-header").offsetHeight + doc.querySelector(".reading-tools").offsetHeight + 24;
      const expected = heading.getBoundingClientRect().top + win.scrollY
        + .42 * (next.getBoundingClientRect().top - heading.getBoundingClientRect().top) - offset;
      assert(Math.abs(win.scrollY - expected) < 4, "Old chapter-introduction reading position was lost");
    } finally { legacyIntro.remove(); }
    const noScript = await mount(firstHTML, { noScripts: true, width: 320 });
    try {
      const doc = noScript.contentDocument;
      assert(doc.querySelector("h1") && doc.querySelector("mark.study-highlight")
        && doc.querySelector(".page-nav .next") && doc.querySelector("[data-complete-lesson]").hidden
        && doc.querySelector(".official-unit").checkVisibility()
        && !doc.querySelector(".lesson-annotations").open,
      "A lesson cannot be read and navigated without JavaScript");
      doc.querySelector(".lesson-annotations > summary").click();
      assert(doc.querySelector(".admonition.tip").checkVisibility(),
        "Supplementary explanations cannot be opened without JavaScript");
      const answer = [...doc.querySelectorAll(".lesson-annotations details")].find((detail) =>
        detail.querySelector("summary").textContent === "Answer and reasoning");
      const reasoning = answer?.querySelector("p");
      assert(reasoning && !answer.open && !reasoning.checkVisibility(),
        "Checkpoint reasoning is exposed before the learner requests it");
      answer.querySelector("summary").click();
      assert(answer.open && reasoning.checkVisibility(),
        "Checkpoint reasoning cannot be opened without JavaScript");
      answer.querySelector("summary").click();
      assert(!answer.open && !reasoning.checkVisibility(),
        "Checkpoint reasoning cannot be collapsed again");
    } finally { noScript.remove(); }
  }
  await checkLearning();
  await checkCompletionBadges();
  for (const noScripts of [false, true]) {
    const anchored = await mount(await load("guide-relational-and-container-basics.html"), {
      width: 320, noScripts, hash: "relational-database-basics",
    });
    try {
      await tick(); await tick();
      const target = anchored.contentDocument.getElementById("relational-database-basics");
      assert(target && target.checkVisibility(), "An existing subsection link is hidden inside closed notes");
      if (!noScripts) assert(target.closest("details").open, "Bookmark navigation did not open its annotation disclosure");
    } finally { anchored.remove(); }
  }
  const calloutFrame = await mount(await load("02-study-guide-full.html"), { width: 390 });
  try {
    const doc = calloutFrame.contentDocument;
    const win = calloutFrame.contentWindow;
    const boxes = [...doc.querySelectorAll(".admonition")];
    for (const kind of ["note", "tip", "important", "warning"]) {
      assert(boxes.some((box) => box.classList.contains(kind)), `Missing ${kind} study callouts`);
    }
    for (const theme of ["light", "dark"]) {
      doc.documentElement.dataset.theme = theme;
      for (const box of boxes) {
        const title = box.querySelector(".admonition-title");
        const background = win.getComputedStyle(box).backgroundColor;
        assert(title.querySelector('svg[aria-hidden="true"]') && /Note|Info|Tip|Important|Warning/.test(title.textContent)
          && !box.matches('[role="alert"], [aria-live]') && !box.querySelector('[role="alert"], [aria-live]'),
        "A static study callout lacks a text label or interrupts assistive technology");
        assert(contrastRatio(win.getComputedStyle(box).color, background) >= 4.5
          && contrastRatio(win.getComputedStyle(title).color, background) >= 4.5,
        `${theme} callout text contrast is too low`);
      }
    }
    doc.documentElement.style.fontSize = "150%";
    assert(boxes.every((box) => box.scrollWidth <= box.clientWidth + 1), "Enlarged callout text overflows on phones");
    doc.documentElement.style.removeProperty("font-size");
    const print = [...doc.styleSheets].flatMap((sheet) => [...sheet.cssRules]).find((rule) => rule.media?.mediaText === "print");
    print.media.mediaText = "all";
    assert(boxes.every((box) => win.getComputedStyle(box).backgroundColor === "rgba(0, 0, 0, 0)"
      && luminance(win.getComputedStyle(box.querySelector(".admonition-title")).color) < .1),
    "Dark-theme print callouts retain dark fills or unreadable labels");
    assert(win.__errors.length === 0, win.__errors.join("; "));
  } finally { calloutFrame.remove(); }
  assert(expectedDiagrams.size > 0 && diagrams.size === expectedDiagrams.size
    && [...expectedDiagrams].every((source) => diagrams.has(source)), "Not every referenced diagram was decoded");
  let svgTextBoundsChecked = 0;
  let diagramThemeChecks = 0;
  for (const source of diagrams) {
    const response = await fetch(new URL(source, base), { cache: "no-store" });
    assert(response.ok, `Could not read SVG: ${source}`);
    const markup = await response.text();
    const frame = await mount(`<html><head></head><body>${markup}</body></html>`, { width: 680, noScripts: true });
    try {
      const doc = frame.contentDocument;
      await doc.fonts.ready;
      const svg = doc.querySelector("svg");
      const rules = Array.from(doc.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules));
      const dark = rules.find((rule) => rule.media && /prefers-color-scheme:\s*dark/.test(rule.media.mediaText));
      const print = rules.find((rule) => rule.media?.mediaText === "print");
      assert(dark && print, `${source}: missing diagram theme styles`);
      const originalDark = dark.media.mediaText;
      const originalPrint = print.media.mediaText;
      try {
        for (const theme of ["light", "dark", "print"]) {
          dark.media.mediaText = theme === "light" ? "not all" : "all";
          print.media.mediaText = theme === "print" ? "all" : "not all";
          const tokens = frame.contentWindow.getComputedStyle(svg);
          const color = (name) => tokens.getPropertyValue(`--${name}`).trim();
          for (const name of ["bg", "panel", "ink", "muted", "line", "accent", "tint"]) {
            assertWarm(color(name), `${source}: ${theme} ${name}`);
          }
          for (const foreground of ["ink", "muted", "accent"]) {
            for (const background of ["bg", "panel", "tint"]) {
              assert(contrastRatio(color(foreground), color(background)) >= 4.5,
                `${source}: ${theme} diagram ${foreground}/${background} contrast is too low`);
            }
          }
          diagramThemeChecks++;
        }
      } finally {
        dark.media.mediaText = originalDark;
        print.media.mediaText = originalPrint;
      }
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
  return { reports, questionsExercised: 138, diagramsDecoded: diagrams.size, svgTextBoundsChecked, diagramThemeChecks,
    typography,
    responsivePages: responsiveFiles.length, responsiveChecks: responsiveFiles.length * viewports.length, viewports,
    mobileTypography: "readable body, answers, code, captions, tables, reduced exam gutters, and the 150% text-size limit",
    responsiveExamStates: ["start", "question", "review", "confirm", "results"],
    readingBookmarks: "add, toggle, remove, and cross-tab updates",
    savedItemRemoval: "bookmark removal preserves reading positions, retains focus, and reports storage failures",
    savedUniqueness: "automatic legacy/full/lesson duplicate cleanup, newest-position retention, independent sections, concurrent aliases and visible migration failures",
    readingResume: "fractional position, bookmark-only dialog, and explicit-anchor priority",
    legacyExamAttempts: "all four pre-cleanup banks retain active answers/flags and locked submitted scores; unknown versions remain rejected",
    retiredPages: "unavailable saved records remain removable without corrupting retained bookmarks, history, or exams",
    labImplementations: "required code starts collapsed and direct implementation links reveal it on mobile and desktop",
    quietResume: "restores reading without an automatic banner; actionable error notices remain",
    readingStorage: "visible failures and confirmed recovery without changing exam attempts",
    learningProgress: "explicit reversible completion, chapter/overall totals, continuation, reload and cross-tab updates",
    learningHighlights: "always-visible curated marks without code changes",
    personalAnnotations: "per-lesson selection and saved-count dialog, touch saving, legacy ACR saves, removal and undo, changed-text safety, cross-tab refresh and explicit storage recovery",
    visualRefinement: "compact mobile lesson chrome, wider reading column, light/dark text contrast and reduced motion",
    paletteContrasts,
    printHighlights: "light paper and readable highlights with a dark system theme",
    themePreference: "Slate in light and dark, no-script device defaults, early mode restoration, reload/navigation, cached history restoration, cross-tab updates, and visible storage failures",
    readingIndicators: "current official section, responsive title/actions, top/end scroll position, disclosure resizing, and denied storage",
    textSizePreference: "More-menu controls, bounded sizes, reset, early restoration, mobile/desktop access, cross-tab and cached-page updates, touch targets, and visible storage recovery",
    enlargedReadingControls: "Selected passages retain four visible lines on small phones with a saved count and the Save highlight bar",
    printedDiagrams: "Compact and full-size diagrams fit print containers at default and enlarged screen text sizes",
    learningRecovery: "visible storage failures and confirmed isolated reset",
    legacyGuide: "mapped Saved links, selected/removable bookmarks, fractional resume and dashboard preservation",
    noScriptAnswerKeys: "inert and hidden", resumeWithStaleHash: "saved cursor retained",
    shellTabs: "Bash-default variants, preserved PowerShell, independent keyboard selection, active-shell copy, pending-copy switching, manual fallback, print and no-script access",
    clipboardFallbacks: true, storageFailures: "visible", realClipboardUsed: false,
    realSavedAttemptsUntouched: true, corruptSaves: "confirmed replacement", invalidBank: "visible failure without exposed keys" };
};
