(async function () {
  "use strict";

  const KEY = "ai200.reading.v1";
  const emptyState = () => ({ schema: 1, bookmarks: [], positions: {}, lastPage: null });
  const sectionId = (value) => typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(value);
  const labelText = (value) => typeof value === "string" && value.trim().length > 0 && value.length <= 500;
  const timestamp = (value) => Number.isFinite(value) && value >= 0 && value <= 8640000000000000;

  class SavedDataError extends Error {}

  function readingPage(record, sections = {}) {
    if (record.page === "03-lab-workbook.html") {
      return sections[`${record.page}#${record.section}`] || record.page;
    }
    if (record.page !== "02-study-guide.html" && record.page !== "02-study-guide-full.html") return record.page;
    const mapped = Object.hasOwn(sections, record.section) ? sections[record.section] : null;
    return mapped && mapped !== "02-study-guide.html" ? mapped : "02-study-guide-full.html";
  }

  const bookmarkKey = (record, sections) => `${readingPage(record, sections)}#${record.section}`;
  const positionFor = (state, record, sections) => Object.entries(state.positions)
    .find(([page, position]) => readingPage({ page, ...position }, sections) === readingPage(record, sections))?.[1];

  function deduplicateState(state, sections = {}) {
    const bookmarks = new Map();
    for (const entry of state.bookmarks) {
      const key = bookmarkKey(entry, sections);
      if (!bookmarks.has(key) || entry.createdAt < bookmarks.get(key).createdAt) bookmarks.set(key, entry);
    }
    const positions = new Map();
    for (const [page, position] of Object.entries(state.positions)) {
      const key = readingPage({ page, ...position }, sections);
      const existing = positions.get(key);
      if (!existing || position.updatedAt > existing[1].updatedAt
        || (position.updatedAt === existing[1].updatedAt && page === state.lastPage)) positions.set(key, [page, position]);
    }
    if (bookmarks.size === state.bookmarks.length && positions.size === Object.keys(state.positions).length) return state;
    const lastPage = state.lastPage === null ? null
      : positions.get(readingPage({ page: state.lastPage, ...state.positions[state.lastPage] }, sections))[0];
    return { ...state, bookmarks: [...bookmarks.values()], positions: Object.fromEntries(positions.values()), lastPage };
  }

  function decodeState(raw, pages, retiredPages = {}) {
    if (raw === null) return emptyState();
    let value;
    try { value = JSON.parse(raw); }
    catch (error) { throw new SavedDataError("Saved reading data is not valid JSON.", { cause: error }); }
    const readingPages = new Set(pages.filter((page) => page.kind === "reading").map((page) => page.path));
    for (const page of Object.keys(retiredPages)) readingPages.add(page);
    const point = (entry) => entry && sectionId(entry.section) && labelText(entry.label);
    const bookmarksValid = Array.isArray(value?.bookmarks)
      && value.bookmarks.every((entry) => point(entry) && readingPages.has(entry.page) && timestamp(entry.createdAt));
    const positionsValid = value?.positions && typeof value.positions === "object" && !Array.isArray(value.positions)
      && Object.entries(value.positions).every(([page, entry]) => readingPages.has(page) && point(entry)
        && Number.isFinite(entry.fraction) && entry.fraction >= 0 && entry.fraction <= 1
        && typeof entry.atTop === "boolean" && timestamp(entry.updatedAt));
    if (!value || value.schema !== 1 || !bookmarksValid || !positionsValid
      || !(value.lastPage === null || (readingPages.has(value.lastPage) && Object.hasOwn(value.positions, value.lastPage)))) {
      throw new SavedDataError("Saved reading data has an invalid or incompatible structure.");
    }
    return value;
  }

  function setBookmark(state, bookmark, enabled, sections = {}) {
    const matches = (entry) => bookmarkKey(entry, sections) === bookmarkKey(bookmark, sections);
    const existing = state.bookmarks.find(matches);
    const bookmarks = state.bookmarks.filter((entry) => !matches(entry));
    if (enabled) bookmarks.push(existing || bookmark);
    return deduplicateState({ ...state, bookmarks }, sections);
  }

  function withPosition(state, page, position, sections = {}) {
    return deduplicateState({ ...state, positions: { ...state.positions, [page]: position }, lastPage: page }, sections);
  }

  function removePosition(state, page, sections = {}, section = state.positions[page]?.section) {
    if (!section) return state;
    const target = readingPage({ page, section }, sections);
    const positions = Object.fromEntries(Object.entries(state.positions)
      .filter(([path, position]) => readingPage({ page: path, ...position }, sections) !== target));
    const lastPage = state.lastPage !== null && !Object.hasOwn(positions, state.lastPage)
      ? Object.keys(positions).sort((a, b) => positions[b].updatedAt - positions[a].updatedAt)[0] || null
      : state.lastPage;
    return deduplicateState({ ...state, positions, lastPage }, sections);
  }

  function readingHref(record, resume = false, sections = {}) {
    let page = record.page === "02-study-guide.html" && Object.hasOwn(sections, record.section)
      ? sections[record.section] : record.page;
    if (page === "03-lab-workbook.html") page = readingPage(record, sections);
    if (resume && record.page === "02-study-guide.html" && page === record.page && Object.keys(sections).length) {
      page = "02-study-guide-full.html";
    }
    return `${page}${resume ? "?resume=1" : ""}#${encodeURIComponent(record.section)}`;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { KEY, emptyState, decodeState, deduplicateState, setBookmark, withPosition, removePosition, readingHref, SavedDataError };
  }
  if (typeof document === "undefined") return;
  if (document.documentElement.dataset.guideRedirecting) return;

  const actionIcon = (paths) => `<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const icon = actionIcon('<path d="M6 3h12v18l-6-4-6 4z"/>');
  const closeIcon = actionIcon('<path d="m6 6 12 12M18 6 6 18"/>');
  const removeIcon = actionIcon('<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>');
  const upIcon = actionIcon('<path d="m6 10 6-6 6 6M12 4v16"/>');
  const downIcon = actionIcon('<path d="m6 14 6 6 6-6M12 4v16"/>');
  const historyIcon = actionIcon('<path d="M3 11a9 9 0 1 1 2.5 7M3 5v6h6M12 7v5l3 2"/>');
  const dockIcon = actionIcon('<path d="m8 5 10 7-10 7z"/>');
  const header = document.querySelector(".site-header");
  const menu = document.querySelector(".site-menu-toggle");
  const navigation = document.querySelector(".site-nav");
  const examNavigation = document.getElementById("exam-navigation");
  const settings = document.getElementById("reading-settings");
  const topics = document.getElementById("topic-menu");
  const textSizeSettings = document.getElementById("text-size-settings");
  const wideHeader = matchMedia("(min-width: 1280px)");
  const phoneMenu = matchMedia("(max-width: 699px)");
  const pageBehind = document.querySelector(".layout");
  // On phones the open menu fills the screen, so the page behind it must not take focus or scroll.
  function syncMenuLock() {
    if (pageBehind) pageBehind.inert = Boolean(header.dataset.menuOpen) && phoneMenu.matches;
  }
  function closeMenu() {
    delete header.dataset.menuOpen;
    menu.setAttribute("aria-expanded", "false");
    settings.hidden = true;
    examNavigation.hidden = true;
    topics.hidden = true;
    textSizeSettings.hidden = true;
    syncMenuLock();
  }
  menu.hidden = false;
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    if (open) {
      document.documentElement.style.setProperty("--header-closed-height", `${header.offsetHeight}px`);
      header.dataset.menuOpen = "true";
      settings.hidden = false;
      examNavigation.hidden = false;
      topics.hidden = false;
      textSizeSettings.hidden = false;
      syncMenuLock();
      // Keep the learner's place open: the lesson being read, or on other pages the last lesson visited.
      const here = topics.querySelector("[aria-current], [data-resume]");
      for (const group of topics.querySelectorAll(".topic-details")) group.open = Boolean(here && group.contains(here));
      if (here) {
        // Scroll only the menu: scrollIntoView would also move the page behind it.
        const bar = header.querySelector(".header-inner").offsetHeight;
        const hereTop = here.getBoundingClientRect().top - header.getBoundingClientRect().top + header.scrollTop;
        header.scrollTop = Math.max(0, hereTop - bar - (header.clientHeight - bar - here.offsetHeight) / 2);
      }
    } else closeMenu();
  });
  for (const links of [navigation, examNavigation, topics]) {
    links.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.dataset.menuOpen) {
      closeMenu();
      menu.focus({ preventScroll: true });
    }
  });
  wideHeader.addEventListener("change", closeMenu);
  phoneMenu.addEventListener("change", syncMenuLock);
  document.documentElement.classList.add("navigation-ready");
  const headerInner = header.querySelector(".header-inner");
  const headerControls = [...headerInner.children];
  const profileButton = headerInner.querySelector("[data-sync-account]");
  const compactHeader = matchMedia("(min-width: 700px)");
  // Labs is a top-bar link only in the wide layout. Otherwise it is the first row of the scrolling menu, so only the bar stays pinned.
  function placeNavigation(inBar) {
    if (inBar === (navigation.parentElement === headerInner)) return;
    if (inBar) headerInner.insertBefore(navigation, headerInner.querySelector(".theme-toggle"));
    else examNavigation.before(navigation);
  }
  function setHeaderHeight() {
    const navigationFocused = navigation.contains(document.activeElement);
    const focusedLink = navigationFocused ? document.activeElement : null;
    delete header.dataset.headerStacked;
    const hasProfileLabel = Boolean(profileButton?.checkVisibility() && profileButton.querySelector("[data-sync-label]")?.textContent);
    const attempts = (wideHeader.matches ? [["wide", true], ["wide", false], ["compact", true], ["compact", false], ["minimal", false]]
      : compactHeader.matches ? [["compact", true], ["compact", false], ["minimal", false]] : [["minimal", false]])
      .filter(([, label]) => !label || hasProfileLabel);
    for (const [layout, label] of attempts) {
      header.dataset.headerLayout = layout;
      placeNavigation(layout === "wide");
      header.dataset.profileLabel = label ? "shown" : "hidden";
      const style = getComputedStyle(headerInner);
      const available = headerInner.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const controls = headerControls.filter((control) => control.checkVisibility()
        && (control !== navigation || layout === "wide"));
      const required = controls.reduce((width, control) => width + control.getBoundingClientRect().width, 0)
        + Math.max(0, controls.length - 1) * parseFloat(style.columnGap);
      if (required <= available) break;
      if (layout === "minimal") header.dataset.headerStacked = "";
    }
    if (header.hasAttribute("data-header-stacked")) {
      const stackedStyle = getComputedStyle(headerInner);
      const tracks = stackedStyle.gridTemplateColumns.split(" ").map(parseFloat).filter(Number.isFinite);
      const stackedWidth = tracks.reduce((width, track) => width + track, 0)
        + Math.max(0, tracks.length - 1) * parseFloat(stackedStyle.columnGap);
      const stackedAvailable = headerInner.clientWidth - parseFloat(stackedStyle.paddingLeft) - parseFloat(stackedStyle.paddingRight);
      if (stackedWidth > stackedAvailable + .5 || headerInner.scrollWidth > headerInner.clientWidth) {
        header.dataset.headerStacked = "wrap";
      }
    }
    if (focusedLink && document.activeElement !== focusedLink && focusedLink.checkVisibility()) focusedLink.focus({ preventScroll: true });
    if (navigationFocused && header.dataset.headerLayout !== "wide" && !header.dataset.menuOpen) menu.focus({ preventScroll: true });
    header.style.setProperty("--header-row-height", `${headerInner.offsetHeight}px`);
    document.documentElement.style.setProperty("--site-header-height", `${header.offsetHeight}px`);
  }
  let headerUpdatePending = false;
  const scheduleHeaderUpdate = () => {
    if (headerUpdatePending) return;
    headerUpdatePending = true;
    requestAnimationFrame(() => {
      headerUpdatePending = false;
      setHeaderHeight();
    });
  };
  const headerObserver = new ResizeObserver(scheduleHeaderUpdate);
  headerObserver.observe(header);
  headerObserver.observe(headerInner);
  if (profileButton) headerObserver.observe(profileButton);
  document.addEventListener("ai200:profile-change", scheduleHeaderUpdate);
  examNavigation.hidden = true;
  setHeaderHeight();
  const contents = document.querySelector(".page-contents");
  const wideContents = matchMedia("(min-width: 1100px)");
  if (document.body.classList.contains("page-reading")) {
    contents.open = wideContents.matches;
    wideContents.addEventListener("change", () => { contents.open = wideContents.matches; });
  }
  const contentsEntries = [...contents.querySelectorAll("[data-contents-target]")]
    .map((item) => ({ item, target: document.getElementById(item.dataset.contentsTarget),
      link: item.querySelector("a") }))
    .filter(({ target }) => target);
  let contentsUpdatePending = false;
  let updateReadingIndicators;
  function updateContents() {
    contentsUpdatePending = false;
    let active;
    const headerBottom = header.getBoundingClientRect().bottom + 24;
    for (const entry of contentsEntries) {
      entry.item.hidden = !entry.target.checkVisibility();
      entry.link.removeAttribute("aria-current");
      if (!entry.item.hidden && (!active || entry.target.getBoundingClientRect().top <= headerBottom)) {
        active = entry;
      }
    }
    active?.link.setAttribute("aria-current", "location");
    updateReadingIndicators?.();
  }
  function scheduleContents() {
    if (contentsUpdatePending) return;
    contentsUpdatePending = true;
    requestAnimationFrame(updateContents);
  }
  document.addEventListener("toggle", scheduleContents, true);
  window.addEventListener("scroll", scheduleContents, { passive: true });
  window.addEventListener("resize", scheduleContents);
  window.addEventListener("hashchange", scheduleContents);
  updateContents();

  const pendingTables = new Set();
  let tableUpdatePending = false;
  const tableObserver = new ResizeObserver((entries) => {
    for (const { target } of entries) pendingTables.add(target.closest(".table-wrap"));
    if (tableUpdatePending) return;
    tableUpdatePending = true;
    requestAnimationFrame(() => {
      tableUpdatePending = false;
      for (const wrapper of pendingTables) {
        wrapper.toggleAttribute("data-overflow", wrapper.scrollWidth > wrapper.clientWidth + 1);
      }
      pendingTables.clear();
    });
  });
  for (const wrapper of document.querySelectorAll(".table-wrap")) {
    const table = wrapper.querySelector("table");
    const headers = [...(table.tHead?.rows || [])];
    const rows = [...table.tBodies].flatMap((body) => [...body.rows]);
    if (headers.length === 1 && headers[0].cells.length && rows.length && !table.tFoot && !table.querySelector("table")
      && [...table.rows].every((row) => row.cells.length === headers[0].cells.length
        && [...row.cells].every((cell) => cell.colSpan === 1 && cell.rowSpan === 1))
      && rows.every((row) => [...row.cells].every((cell) => cell.tagName === "TD"))) {
      const labels = [...headers[0].cells].map((cell) => cell.textContent.trim());
      table.setAttribute("role", "table");
      table.tHead.setAttribute("role", "rowgroup");
      headers[0].setAttribute("role", "row");
      for (const cell of headers[0].cells) cell.setAttribute("role", "columnheader");
      for (const body of table.tBodies) body.setAttribute("role", "rowgroup");
      for (const row of rows) {
        row.setAttribute("role", "row");
        [...row.cells].forEach((cell, index) => {
          cell.setAttribute("role", "cell");
          cell.dataset.label = labels[index];
          cell.toggleAttribute("data-table-wide", labels.length <= 2 || cell.textContent.trim().length > 60
            || /^description$/i.test(labels[index]));
        });
      }
      table.setAttribute("data-mobile-cards", "");
    }
    tableObserver.observe(wrapper);
    tableObserver.observe(table);
  }

  const notice = document.createElement("div");
  notice.className = "study-notice";
  notice.hidden = true;
  notice.setAttribute("role", "status");
  notice.innerHTML = `<span class="notice-message"></span><button type="button" class="icon-button" aria-label="Dismiss reading notice" title="Dismiss reading notice">${closeIcon}</button><span class="notice-countdown" aria-hidden="true" hidden></span>`;
  document.body.append(notice);
  const noticeProgress = notice.querySelector(".notice-countdown");
  let noticeCountdown;
  function dismissNotice() {
    if (noticeCountdown) {
      noticeCountdown.onfinish = null;
      noticeCountdown.cancel();
      noticeCountdown = null;
    }
    notice.hidden = true;
  }
  function resumeNotice() {
    if (!notice.matches(":hover, :focus-within")) noticeCountdown?.play();
  }
  notice.querySelector("button").addEventListener("click", dismissNotice);
  notice.addEventListener("pointerenter", () => noticeCountdown?.pause());
  notice.addEventListener("pointerleave", resumeNotice);
  notice.addEventListener("focusin", () => noticeCountdown?.pause());
  notice.addEventListener("focusout", resumeNotice);
  function announce(message, error = false) {
    dismissNotice();
    notice.setAttribute("role", error ? "alert" : "status");
    notice.dataset.state = error ? "error" : "success";
    notice.querySelector(".notice-message").textContent = message;
    noticeProgress.hidden = error;
    notice.hidden = false;
    if (!error) {
      noticeCountdown = noticeProgress.animate(
        [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
        { duration: 3000, fill: "forwards", easing: matchMedia("(prefers-reduced-motion: reduce)").matches ? "steps(3, end)" : "linear" }
      );
      noticeCountdown.onfinish = dismissNotice;
      if (notice.matches(":hover, :focus-within")) noticeCountdown.pause();
    }
  }

  let config;
  try {
    config = JSON.parse(document.getElementById("study-library-data").textContent);
    if (!Array.isArray(config.pages) || !config.pages.some((page) => page.path === config.current)) {
      throw new Error("Missing current page in the study navigation metadata.");
    }
  } catch (error) {
    console.error("Study library initialization failed", error);
    announce("Bookmarks could not start because this page's navigation metadata is invalid. Study content remains available.", true);
    return;
  }
  const pageLabels = new Map(config.pages.map((page) => [page.path, page.label]));
  const article = document.querySelector(".study-article");
  const labIndex = article?.querySelector(".lab-index");
  const labResume = labIndex?.querySelector("[data-lab-resume]");
  const individualLab = config.current.startsWith("lab-");
  const libraryButton = document.querySelector(".study-library-toggle");
  const reading = config.kind === "reading" && !config.guideHub;
  const records = reading ? [...article.querySelectorAll("h1[id], h2[id], h3[id], h4[id]")]
    .filter((element) => !element.closest("dialog, [data-annotation-tools]"))
    .map((element) => ({ element, section: element.id, label: element.textContent.replace(/\s+/g, " ").trim() })) : [];
  const positionRecords = reading ? [...article.querySelectorAll("h1[id], h2[id], h3[id], h4[id], [role='heading'][id]")]
    .filter((element) => !element.closest("dialog, [data-annotation-tools]"))
    .map((element) => records.find((record) => record.element === element)
      || { element, section: element.id, label: element.textContent.replace(/\s+/g, " ").trim() }) : [];
  const storage = await (window.AI200Sync?.ready || Promise.resolve(localStorage));
  let current = records[0];
  let state = emptyState();
  let issue = "";
  let corrupt = false;
  let restoring = true;
  let labArrival = null;
  let interacted = false;
  let seen = document.visibilityState === "visible";
  let saveTimer;
  let historyRemoved = false;

  const dialog = document.createElement("dialog");
  dialog.id = "study-saved-dialog";
  dialog.className = "study-saved-dialog";
  dialog.setAttribute("aria-labelledby", "study-saved-title");
  dialog.innerHTML = `
    <div class="saved-dialog-heading"><h2 id="study-saved-title">Your study library</h2><button type="button" class="icon-button" data-reading-action="close" aria-label="Close study library" title="Close study library" autofocus>${closeIcon}</button></div>
    <p class="saved-privacy">${window.AI200Sync?.cloud
      ? "Signed-in bookmarks and reading history sync with your Microsoft account. Browser-only originals stay unchanged until you explicitly import them."
      : "Bookmarks and reading history stay in this browser on this site's domain. They do not sync to another device."}</p>
    <p class="visually-hidden" data-saved-status role="status"></p>
    <p class="saved-issue" role="alert" hidden></p>
    <div class="saved-recovery" hidden>
      <button type="button" data-reading-action="retry">Retry storage</button>
      <button type="button" data-reading-action="reset" hidden>Reset damaged reading data</button>
      <div class="saved-reset-confirm" hidden>
        <p>Delete this browser's bookmarks and reading history? Exam attempts will not be changed.</p>
        <button type="button" data-reading-action="confirm-reset">Delete reading data</button>
        <button type="button" data-reading-action="cancel-reset">Cancel</button>
      </div>
    </div>
    <section><h3>${historyIcon}Continue reading</h3><div data-reading-history></div></section>
    <section><h3>${icon}Bookmarked sections</h3><div data-reading-bookmarks></div></section>`;
  document.body.append(dialog);
  libraryButton.hidden = false;
  libraryButton.addEventListener("click", () => {
    closeMenu();
    menu.focus({ preventScroll: true });
    refresh();
    renderSaved();
    dialog.querySelector("[data-saved-status]").textContent = "";
    dialog.showModal();
  });
  dialog.addEventListener("close", () => { menu.focus({ preventScroll: true }); });
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("a")) dialog.close();
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  let tools;
  if (reading) {
    const lessonTools = article.querySelector("[data-lesson-controls]");
    const actions = document.createElement("div");
    actions.className = "reading-actions";
    actions.innerHTML = `<button type="button" class="bookmark-current">${icon}    <span>Bookmark</span></button>`;
    if (lessonTools) {
      tools = lessonTools;
      tools.classList.add("reading-tools", "lesson-tools");
      actions.append(tools.querySelector("[data-highlight-review]"));
    } else {
      tools = document.createElement("div");
      tools.className = "reading-tools";
      tools.setAttribute("aria-label", "Reading controls");
      article.before(tools);
    }
    // Top and Bottom come last and share a row in the phone drawer.
    const edges = document.createElement("div");
    edges.className = "reading-edges";
    edges.innerHTML = `<button type="button" data-reading-top>${upIcon}<span>Top</span></button><button type="button" data-reading-bottom>${downIcon}<span>Bottom</span></button>`;
    actions.append(edges);
    const currentLabel = document.createElement("span");
    currentLabel.className = "reading-current";
    // Below 700px CSS turns this wrapper into a left-edge drawer; wider screens lay out its children in the toolbar.
    const dock = document.createElement("div");
    dock.className = "reading-dock";
    const dockToggle = document.createElement("button");
    dockToggle.type = "button";
    dockToggle.className = "reading-dock-toggle";
    dockToggle.setAttribute("aria-controls", "reading-dock-panel");
    dockToggle.innerHTML = dockIcon;
    const dockPanel = document.createElement("div");
    dockPanel.className = "reading-dock-panel";
    dockPanel.id = "reading-dock-panel";
    dockPanel.append(currentLabel, actions);
    dock.append(dockToggle, dockPanel);
    tools.append(dock);
    const setDock = (open, returnFocus = false) => {
      const label = open ? "Hide page tools" : "Show page tools";
      dock.toggleAttribute("data-open", open);
      dockToggle.setAttribute("aria-expanded", String(open));
      dockToggle.setAttribute("aria-label", label);
      dockToggle.title = label;
      if (returnFocus && dockToggle.checkVisibility()) dockToggle.focus({ preventScroll: true });
    };
    setDock(false);
    dockToggle.addEventListener("click", () => setDock(!dock.hasAttribute("data-open")));
    dock.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && dock.hasAttribute("data-open")) setDock(false, true);
    });
    const progress = document.createElement("progress");
    progress.className = "page-scroll-progress";
    progress.max = 100;
    progress.value = 0;
    progress.setAttribute("aria-label", "Page scroll progress");
    header.append(progress);
    updateReadingIndicators = () => {
      const boundary = header.offsetHeight + (getComputedStyle(tools).position === "sticky" ? tools.offsetHeight : 0) + 24;
      const visible = contentsEntries.filter((entry) => !entry.item.hidden);
      const active = visible.findLast((entry) => entry.target.getBoundingClientRect().top <= boundary) ?? visible[0];
      const label = active?.link.textContent.trim() || records[0]?.label || "";
      if (currentLabel.textContent !== label) {
        currentLabel.textContent = label;
        currentLabel.title = label;
      }
      const remaining = document.documentElement.scrollHeight - window.innerHeight;
      const percent = remaining > 0 ? Math.max(0, Math.min(100, Math.round(window.scrollY / remaining * 100))) : 100;
      progress.value = percent;
      progress.setAttribute("aria-valuetext", `${percent}% of page scrolled; ${100 - percent}% remaining`);
      progress.title = `${percent}% of page scrolled`;
    };
    new ResizeObserver(scheduleContents).observe(document.body);
    updateReadingIndicators();
    const jumpTo = (top) => {
      window.scrollTo({ top, behavior: "instant" });
      capture();
      if (dock.hasAttribute("data-open")) setDock(false, true);
    };
    tools.querySelector("[data-reading-top]").addEventListener("click", () => jumpTo(0));
    tools.querySelector("[data-reading-bottom]").addEventListener("click", () => jumpTo(document.documentElement.scrollHeight));
    for (const record of records.filter((entry) => entry.element.tagName !== "H1")) {
      const label = document.createElement("span");
      label.className = "heading-label";
      label.append(...record.element.childNodes);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "section-bookmark";
      button.dataset.bookmarkSection = record.section;
      button.innerHTML = icon;
      record.element.classList.add("bookmarkable-heading");
      record.element.append(label, button);
    }
    article.addEventListener("click", (event) => {
      const button = event.target.closest("[data-bookmark-section]");
      if (button) bookmark(records.find((record) => record.section === button.dataset.bookmarkSection), button);
    });
    tools.querySelector(".bookmark-current").addEventListener("click", (event) => {
      capture();
      if (!issue) bookmark(current, event.currentTarget);
    });
  }
  function storageFailure(error) {
    if (!(error instanceof SavedDataError) && !(error instanceof DOMException)) {
      console.error("Unexpected reading-storage failure", error);
      throw error;
    }
    corrupt = error instanceof SavedDataError;
    issue = corrupt
      ? "Saved reading data is damaged or incompatible. It has not been overwritten. Open Saved to reset it explicitly."
      : "This browser could not save or access reading data. Bookmarks and reading resume may be unavailable; open Saved to retry.";
    announce(issue, true);
    renderState();
  }

  function refresh() {
    try {
      const previous = decodeState(storage.getItem(KEY), config.pages, config.retiredPages);
      const next = deduplicateState(previous, config.guideSections);
      const currentPosition = state.positions[config.current]
        || (reading && current && positionFor(state, { page: config.current, section: current.section }, config.guideSections));
      if (currentPosition && !positionFor(next, { page: config.current, ...currentPosition }, config.guideSections)) historyRemoved = true;
      state = next;
      if (next !== previous && !window.AI200Sync?.cloud) storage.setItem(KEY, JSON.stringify(next));
      if (corrupt) { corrupt = false; issue = ""; }
      renderState();
      return true;
    } catch (error) { storageFailure(error); return false; }
  }

  async function persist(change, reset = false) {
    try {
      const previous = reset ? emptyState() : decodeState(storage.getItem(KEY), config.pages, config.retiredPages);
      const next = deduplicateState(change(deduplicateState(previous, config.guideSections)), config.guideSections);
      const writing = storage.setItem(KEY, JSON.stringify(next));
      if (writing && typeof writing.then === "function") await writing;
      state = next;
      issue = "";
      corrupt = false;
      renderState();
      return true;
    } catch (error) { storageFailure(error); return false; }
  }

  function savedLabel(entry) {
    return config.sectionLabels?.[bookmarkKey(entry, config.guideSections)] || entry.label;
  }

  function savedLink(entry, resume) {
    const retired = Object.hasOwn(config.retiredPages || {}, entry.page);
    const link = document.createElement(retired ? "span" : "a");
    if (!retired) link.href = readingHref(entry, resume, config.guideSections);
    link.className = "saved-section-link";
    const label = document.createElement("strong");
    label.textContent = savedLabel(entry);
    const page = document.createElement("span");
    page.textContent = retired
      ? `${config.retiredPages[entry.page]} - page removed${entry.page === "08-worked-implementation-examples.html" ? "; required code is now in Labs" : ""}`
      : pageLabels.get(entry.page === "03-lab-workbook.html" ? readingPage(entry, config.guideSections) : entry.page);
    link.append(label);
    if (page.textContent !== label.textContent) link.append(page);
    return link;
  }

  function removalButton(label, container, change, onRemoved) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-button saved-remove";
    button.innerHTML = removeIcon;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.disabled = Boolean(issue);
    button.addEventListener("click", async () => {
      const index = [...container.querySelectorAll(".saved-remove")].indexOf(button);
      if (!await persist(change)) {
        dialog.querySelector(`[data-reading-action="${corrupt ? "reset" : "retry"}"]`).focus();
        return;
      }
      onRemoved?.();
      const remaining = container.querySelectorAll(".saved-remove");
      (remaining[Math.min(index, remaining.length - 1)] || dialog.querySelector('[data-reading-action="close"]')).focus();
      dialog.querySelector("[data-saved-status]").textContent = label.replace(/^Remove /, "Removed ");
    });
    return button;
  }

  function renderSaved() {
    dialog.querySelector(".saved-issue").textContent = issue;
    dialog.querySelector(".saved-issue").hidden = !issue;
    dialog.querySelector(".saved-recovery").hidden = !issue;
    dialog.querySelector('[data-reading-action="reset"]').hidden = !corrupt;
    dialog.querySelector('[data-reading-action="retry"]').hidden = corrupt;
    const history = dialog.querySelector("[data-reading-history]");
    const bookmarks = dialog.querySelector("[data-reading-bookmarks]");
    history.replaceChildren();
    bookmarks.replaceChildren();
    for (const [page, position] of Object.entries(state.positions).sort((a, b) => b[1].updatedAt - a[1].updatedAt)) {
      const row = document.createElement("div");
      row.className = "saved-entry saved-history-row";
      row.append(savedLink({ page, ...position }, true),
        removalButton(`Remove reading history for ${savedLabel({ page, ...position })}`, history,
          (previous) => removePosition(previous, page, config.guideSections, position.section), () => {
            if (page === config.current || (reading && current
              && readingPage({ page, ...position }, config.guideSections)
                === readingPage({ page: config.current, section: current.section }, config.guideSections))) historyRemoved = true;
          }));
      history.append(row);
    }
    if (!history.childElementCount) history.textContent = "Reading positions are saved automatically as you use the guide, labs and other study documents.";
    for (const entry of [...state.bookmarks].sort((a, b) => b.createdAt - a.createdAt)) {
      const row = document.createElement("div");
      row.className = "saved-entry saved-bookmark-row";
      const remove = removalButton(`Remove bookmark for ${savedLabel(entry)}`, bookmarks,
        (previous) => setBookmark(previous, entry, false, config.guideSections));
      row.append(savedLink(entry, false), remove);
      bookmarks.append(row);
    }
    if (!bookmarks.childElementCount) bookmarks.textContent = "Use a section's bookmark icon or the Bookmark button to keep something here.";
  }

  // On pages that are not lessons, mark the lesson read most recently so the menu can open its chapter.
  function markLastLesson() {
    for (const link of topics.querySelectorAll("a[data-resume]")) {
      link.removeAttribute("data-resume");
      link.querySelector(".topic-resume-badge")?.remove();
    }
    if (topics.querySelector("[aria-current]")) return;
    const links = [...topics.querySelectorAll("a")];
    const paths = new Set(links.map((link) => link.getAttribute("href")));
    const [page] = Object.entries(state.positions).filter(([entry]) => paths.has(entry))
      .sort((a, b) => b[1].updatedAt - a[1].updatedAt)[0] ?? [];
    const link = links.find((entry) => entry.getAttribute("href") === page);
    if (!link) return;
    link.dataset.resume = "";
    const badge = document.createElement("span");
    badge.className = "topic-resume-badge";
    badge.textContent = "Last visited";
    link.append(badge);
  }

  function renderState() {
    markLastLesson();
    if (labResume) {
      const resume = Object.entries(state.positions)
        .filter(([page, position]) => !position.atTop && (page.startsWith("lab-")
          || (page === "03-lab-workbook.html" && readingPage({ page, ...position }, config.guideSections).startsWith("lab-"))
          || (page === config.current && labReadingRecord(positionRecords.find((entry) => entry.section === position.section)))))
        .sort((a, b) => b[1].updatedAt - a[1].updatedAt)[0];
      labResume.hidden = Boolean(issue) || !resume;
      if (resume && !issue) labResume.href = readingHref({ page: resume[0], ...resume[1] }, true, config.guideSections);
    }
    const badge = libraryButton.querySelector(".saved-count");
    badge.textContent = state.bookmarks.length;
    badge.hidden = state.bookmarks.length === 0;
    libraryButton.setAttribute("aria-label", `Saved: ${state.bookmarks.length} bookmarks and reading history${issue ? ". Storage needs attention" : ""}`);
    libraryButton.dataset.state = issue ? "error" : "ready";
    for (const button of document.querySelectorAll("[data-bookmark-section], .bookmark-current")) {
      const record = button.classList.contains("bookmark-current") ? current
        : records.find((entry) => entry.section === button.dataset.bookmarkSection);
      if (!record) continue;
      const selected = state.bookmarks.some((entry) =>
        bookmarkKey(entry, config.guideSections) === bookmarkKey({ page: config.current, section: record.section }, config.guideSections));
      button.setAttribute("aria-pressed", String(selected));
      button.setAttribute("aria-label", `${selected ? "Remove bookmark for" : "Bookmark"} ${record.label}`);
      button.title = `${selected ? "Remove bookmark" : "Bookmark this section"}: ${record.label}`;
      button.disabled = Boolean(issue);
    }
    if (dialog.open) renderSaved();
  }

  async function bookmark(record, button) {
    if (!record) return;
    const enabled = button.getAttribute("aria-pressed") !== "true";
    const entry = { page: config.current, section: record.section, label: record.label, createdAt: Date.now() };
    if (await persist((previous) => setBookmark(previous, entry, enabled, config.guideSections))) {
      announce(enabled ? `Bookmarked: ${record.label}` : `Bookmark removed: ${record.label}`);
    }
  }

  dialog.addEventListener("click", async (event) => {
    const action = event.target.closest("[data-reading-action]")?.dataset.readingAction;
    if (action === "close") dialog.close();
    if (action === "retry" && await persist((previous) => previous)) {
      dialog.querySelector('[data-reading-action="close"]').focus();
      announce("Reading storage is available again.");
    }
    if (action === "reset") dialog.querySelector(".saved-reset-confirm").hidden = false;
    if (action === "cancel-reset") {
      dialog.querySelector(".saved-reset-confirm").hidden = true;
      dialog.querySelector('[data-reading-action="reset"]').focus();
    }
    if (action === "confirm-reset" && await persist(() => emptyState(), true)) {
      historyRemoved = true;
      dialog.querySelector(".saved-reset-confirm").hidden = true;
      dialog.querySelector('[data-reading-action="close"]').focus();
      announce("Bookmarks and reading history cleared. Exam attempts were not changed.");
    }
  });

  const visibleRecords = (entries = positionRecords) => entries.filter((entry) => entry.element.checkVisibility());
  const scrollOffset = () => header.offsetHeight
    + (tools && getComputedStyle(tools).position === "sticky" ? tools.offsetHeight : 0) + 24;
  function labReadingRecord(record) {
    return record && record.element.tagName !== "H1" && !labIndex.contains(record.element);
  }
  function nextPositionRecord(record) {
    // Keep existing fractions relative to their original heading intervals.
    const visible = visibleRecords(record.element.matches("[role='heading']") ? positionRecords : records);
    return visible[visible.indexOf(record) + 1];
  }
  function capture() {
    if (!reading || restoring || dialog.open || header.dataset.menuOpen || issue) return;
    const visible = visibleRecords();
    if (!visible.length) return;
    const boundary = scrollOffset();
    const index = Math.max(0, visible.findLastIndex((entry) => entry.element.getBoundingClientRect().top <= boundary));
    current = visible[index];
    renderState();
    if (labIndex && !labReadingRecord(current)) return;
    if (labArrival) {
      // Loading a lab or jumping to its incoming fragment is not reading progress.
      if (!interacted || (Math.abs(scrollY - labArrival.y) < 1 && location.hash === labArrival.hash)) return;
      labArrival = null;
    }
    if (window.AI200Sync?.cloud && (!window.AI200Sync.signedIn || !interacted)) return;
    if (historyRemoved) return;
    const top = current.element.getBoundingClientRect().top;
    const bottom = nextPositionRecord(current)?.element.getBoundingClientRect().top ?? article.getBoundingClientRect().bottom;
    const fraction = Math.max(0, Math.min(1, (boundary - top) / Math.max(1, bottom - top)));
    const previousPosition = state.positions[config.current];
    if (window.AI200Sync?.cloud && previousPosition?.section === current.section
      && previousPosition.atTop === (scrollY < 8) && Math.abs(previousPosition.fraction - fraction) < 0.005) return;
    persist((previous) => withPosition(previous, config.current, {
      section: current.section, label: current.label, fraction, atTop: scrollY < 8, updatedAt: Date.now(),
    }, config.guideSections));
  }

  refresh();
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === null) refresh();
  });
  window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
  if (!reading) return;
  for (const type of ["pointerdown", "wheel", "touchstart", "keydown"]) {
    window.addEventListener(type, () => { interacted = true; }, { passive: true, once: true });
  }
  function restore() {
    const legacy = state.positions["02-study-guide.html"];
    const legacyTarget = legacy && config.guideSections?.[legacy.section];
    const position = state.positions[config.current]
      || (current && positionFor(state, { page: config.current, section: current.section }, config.guideSections))
      || (legacy && (legacyTarget === config.current
        || (config.current === "02-study-guide-full.html" && (!legacyTarget || legacyTarget === "02-study-guide.html"))) ? legacy : undefined);
    let hash = location.hash.slice(1);
    try { hash = decodeURIComponent(hash); }
    catch (error) {
      if (!(error instanceof URIError)) throw error;
      announce("This link has an invalid section fragment. Choose a section from On this page.", true);
    }
    const requested = new URLSearchParams(location.search).get("resume") === "1";
    const navigationType = performance.getEntriesByType("navigation")[0]?.type;
    const back = navigationType === "back_forward";
    const explicitResume = requested && hash === position?.section;
    const automaticResume = !labIndex && (!hash || navigationType === "reload");
    if (!interacted && !back && position && (explicitResume || automaticResume)) {
      const saved = positionRecords.find((entry) => entry.section === position.section);
      for (let node = saved?.element.parentElement; node; node = node.parentElement) {
        if (node.tagName === "DETAILS") node.open = true;
      }
      const visible = visibleRecords();
      const index = visible.findIndex((entry) => entry.section === position.section);
      if (index >= 0) {
        const record = visible[index];
        const next = nextPositionRecord(record);
        const scrollToPosition = () => {
          const top = record.element.getBoundingClientRect().top + scrollY;
          const bottom = (next?.element ?? article).getBoundingClientRect()[next ? "top" : "bottom"] + scrollY;
          window.scrollTo({ top: position.atTop ? 0 : Math.max(0, top + position.fraction * (bottom - top) - scrollOffset()), behavior: "instant" });
        };
        scrollToPosition();
        // The current-section label can reflow the non-sticky toolbar at enlarged text.
        updateReadingIndicators();
        scrollToPosition();
        if (!position.atTop) {
          record.element.tabIndex = -1;
          record.element.focus({ preventScroll: true });
        }
      } else {
        announce("The previously saved section is no longer available. You can choose a section from On this page.", true);
      }
    } else if (!interacted && !back && hash && !(labIndex && navigationType === "reload")) {
      const target = positionRecords.find((entry) => entry.section === hash);
      if (target) target.element.scrollIntoView({ behavior: "instant", block: "start" });
    }
    if (individualLab) labArrival = { y: scrollY, hash: location.hash };
    restoring = false;
    if (document.visibilityState === "visible") capture();
  }
  const scheduleRestore = () => requestAnimationFrame(() => requestAnimationFrame(restore));
  if (document.readyState === "complete") scheduleRestore();
  else window.addEventListener("load", scheduleRestore, { once: true });
  window.addEventListener("scroll", () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(capture, 250);
  }, { passive: true });
  window.addEventListener("pagehide", () => { if (seen) capture(); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") seen = true;
    if (seen) capture();
  });
}());
