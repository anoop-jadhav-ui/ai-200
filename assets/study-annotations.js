(async function () {
  "use strict";

  const storageKey = (lesson) => `ai200.annotations.v1:${lesson}`;
  class AnnotationDataError extends Error {}
  const emptyState = () => ({ schema: 1, highlights: [] });

  function decodeState(raw) {
    if (raw === null) return emptyState();
    let value;
    try { value = JSON.parse(raw); }
    catch (error) { throw new AnnotationDataError("Personal highlights are not valid JSON.", { cause: error }); }
    if (!value || value.schema !== 1 || !Array.isArray(value.highlights)) {
      throw new AnnotationDataError("Personal highlights have an incompatible structure.");
    }
    const ids = new Set();
    for (const item of value.highlights) {
      if (!item || typeof item.id !== "string" || !/^[a-zA-Z0-9-]+$/.test(item.id) || ids.has(item.id)
        || typeof item.block !== "string" || !item.block
        || typeof item.context !== "string" || typeof item.quote !== "string" || !item.quote.trim()
        || !Number.isSafeInteger(item.start) || !Number.isSafeInteger(item.end)
        || item.start < 0 || item.end <= item.start || item.end > item.context.length
        || item.context.slice(item.start, item.end) !== item.quote) {
        throw new AnnotationDataError("A personal highlight has invalid text anchors.");
      }
      ids.add(item.id);
    }
    for (let index = 0; index < value.highlights.length; index += 1) {
      const item = value.highlights[index];
      if (value.highlights.slice(index + 1).some((other) => other.block === item.block && other.context === item.context
        && other.start < item.end && item.start < other.end)) {
        throw new AnnotationDataError("Personal highlights contain conflicting anchors.");
      }
    }
    return value;
  }

  function addHighlight(state, item) {
    const related = state.highlights.filter((other) => other.block === item.block && other.context === item.context);
    let start = item.start;
    let end = item.end;
    const merged = new Set();
    let changed;
    do {
      changed = false;
      for (const other of related) {
        if (!merged.has(other) && other.start <= end && start <= other.end) {
          merged.add(other);
          start = Math.min(start, other.start);
          end = Math.max(end, other.end);
          changed = true;
        }
      }
    } while (changed);
    const first = state.highlights.find((other) => merged.has(other));
    const record = { ...item, id: first?.id || item.id, start, end, quote: item.context.slice(start, end) };
    return { ...state, highlights: [...state.highlights.filter((other) => !merged.has(other)), record] };
  }

  const matchesPassage = (item, text) => item.context === text && text.slice(item.start, item.end) === item.quote;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { storageKey, emptyState, decodeState, addHighlight, matchesPassage, AnnotationDataError };
  }
  if (typeof document === "undefined") return;
  const linkPrefix = "personal-highlight-";
  const storage = await (window.AI200Sync?.ready || Promise.resolve(localStorage));
  const menu = document.querySelector(".site-menu-toggle");
  const collectionButton = document.querySelector("[data-all-highlights]");
  let jumpToLinkedHighlight;
  if (collectionButton) {
    const config = JSON.parse(document.getElementById("study-library-data").textContent);
    const collection = document.createElement("dialog");
    collection.id = "all-highlights-dialog";
    collection.className = "study-saved-dialog";
    collection.setAttribute("aria-labelledby", "all-highlights-title");
    collection.innerHTML = `
      <div class="study-dialog-heading"><h2 id="all-highlights-title">Highlights</h2>
        <button type="button" class="icon-button" aria-label="Close highlights" title="Close highlights" autofocus>
          <svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
        <p class="study-dialog-intro saved-privacy">Your personal highlights, grouped by lesson and section.</p>
      </div>
      <div class="study-dialog-body">
        <p data-collection-status role="status"></p>
        <div data-highlight-lessons></div>
      </div>`;
    document.body.append(collection);
    const close = collection.querySelector("button");
    const results = collection.querySelector("[data-highlight-lessons]");
    const summary = collection.querySelector("[data-collection-status]");
    let followingLink = false;
    function renderCollection() {
      results.replaceChildren();
      let failed = 0;
      for (const page of config.pages.filter((entry) => entry.lessonId)) {
        let items;
        try { items = decodeState(storage.getItem(storageKey(page.lessonId))).highlights; }
        catch (error) {
          console.warn(`Could not read highlights for ${page.lessonId}`, error);
          failed += 1;
          continue;
        }
        if (!items.length) continue;
        const lesson = document.createElement("section");
        const title = document.createElement("h3");
        title.textContent = `${page.label} (${items.length})`;
        lesson.append(title);
        const groups = new Map();
        for (const item of items) {
          const owner = item.block.slice(0, item.block.lastIndexOf(":"));
          const section = page.highlightSections?.[owner]
            ?? (owner === "extra-explanations" ? "Extra explanation, diagrams, and practice" : "Other saved passages");
          if (!groups.has(section)) groups.set(section, []);
          groups.get(section).push(item);
        }
        for (const [name, records] of groups) {
          const heading = document.createElement("h4");
          heading.textContent = name;
          const quotes = document.createElement("ul");
          quotes.className = "study-dialog-list";
          for (const item of records) {
            const row = document.createElement("li");
            const link = document.createElement("a");
            link.className = "saved-section-link";
            link.href = `${page.path}#${linkPrefix}${item.id}`;
            link.textContent = item.quote;
            link.addEventListener("click", (event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              followingLink = true;
              collection.close();
              if (page.path !== config.current) return;
              event.preventDefault();
              if (location.hash === link.hash) jumpToLinkedHighlight?.();
              else location.hash = link.hash;
            });
            row.append(link);
            quotes.append(row);
          }
          lesson.append(heading, quotes);
        }
        results.append(lesson);
      }
      summary.textContent = failed
        ? `Highlights from ${failed} ${failed === 1 ? "lesson are" : "lessons are"} unavailable. Saved data was not changed.`
        : results.childElementCount ? "" : "No saved highlights yet. Select text in a lesson to save one.";
    }
    collectionButton.addEventListener("click", () => {
      if (menu.getAttribute("aria-expanded") === "true") menu.click();
      menu.focus({ preventScroll: true });
      followingLink = false;
      renderCollection();
      collection.showModal();
    });
    close.addEventListener("click", () => collection.close());
    collection.addEventListener("close", () => {
      if (!followingLink) menu.focus({ preventScroll: true });
    });
    collection.addEventListener("click", (event) => {
      if (event.target !== collection) return;
      const box = collection.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) collection.close();
    });
    collectionButton.hidden = false;
  }
  const tools = document.querySelector("[data-annotation-tools]");
  if (!tools) return;
  const KEY = storageKey(tools.dataset.annotationLesson);
  const article = tools.closest("article");
  const dialog = article.querySelector("[data-personal-dialog]");
  const list = dialog.querySelector("[data-personal-list]");
  const selectionBar = article.querySelector("[data-personal-selection]");
  const saveButton = selectionBar.querySelector("[data-save-personal]");
  const highlightButton = article.querySelector("[data-highlight-review]");
  const count = document.createElement("span");
  count.dataset.personalCount = "";
  count.className = "personal-highlight-count";
  count.setAttribute("aria-hidden", "true");
  highlightButton.append(count);
  const undoButton = dialog.querySelector("[data-personal-undo]");
  const issuePanel = article.querySelector("[data-personal-issue]");
  const status = tools;
  const dialogStatus = dialog.querySelector("[data-personal-dialog-status]");
  const selectionFeedback = document.createElement("p");
  selectionFeedback.className = "annotation-feedback";
  selectionFeedback.setAttribute("role", "status");
  selectionBar.append(selectionFeedback);
  const recoveryLink = document.createElement("a");
  recoveryLink.href = "#personal-highlight-storage";
  recoveryLink.textContent = "Open highlight storage settings";
  recoveryLink.hidden = true;
  selectionBar.append(recoveryLink);
  function positionSelectionBar(range) {
    const rects = Array.from(range.getClientRects()).filter((rect) => rect.width || rect.height);
    const first = rects[0] || range.getBoundingClientRect();
    const last = rects.at(-1) || first;
    selectionBar.hidden = false;
    const bar = selectionBar.getBoundingClientRect();
    const margin = 8;
    const viewport = window.visualViewport;
    const topEdge = (viewport?.offsetTop ?? 0) + margin;
    const leftEdge = (viewport?.offsetLeft ?? 0) + margin;
    const maxTop = Math.max(topEdge, topEdge + (viewport?.height ?? window.innerHeight) - bar.height - 2 * margin);
    const maxLeft = Math.max(leftEdge, leftEdge + (viewport?.width ?? window.innerWidth) - bar.width - 2 * margin);
    const above = first.top - bar.height - margin;
    const below = last.bottom + margin;
    const placeAbove = below > maxTop && above >= topEdge;
    const top = Math.max(topEdge, Math.min(placeAbove ? above : below, maxTop));
    const left = Math.max(leftEdge, Math.min(placeAbove ? first.left : last.right - bar.width, maxLeft));
    selectionBar.style.left = `${left}px`;
    selectionBar.style.top = `${top}px`;
    selectionBar.dataset.placement = placeAbove ? "above" : "below";
  }
  const blockSelector = "p, li, td, dt, dd";
  const excluded = "pre, .code-block, button, .admonition-title, .page-metadata, .annotations-label";
  const blocks = new Map();
  const elements = new Map();
  const counts = new Map();
  for (const element of article.querySelectorAll(blockSelector)) {
    const owner = element.closest(".official-unit, .lesson-annotations, [data-guide-callout]");
    if (!owner || element.closest(excluded)) continue;
    const ownerKey = owner.id || owner.getAttribute("aria-labelledby") || "extra-explanations";
    const index = counts.get(ownerKey) || 0;
    counts.set(ownerKey, index + 1);
    const key = `${ownerKey}:${index}`;
    element.dataset.personalBlock = key;
    const block = { element, key };
    blocks.set(key, block);
    elements.set(element, block);
  }

  function model(block) {
    const walker = document.createTreeWalker(block.element, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement.closest(blockSelector) === block.element && !node.parentElement.closest(excluded)
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    let text = "";
    let node;
    while ((node = walker.nextNode())) {
      nodes.push({ node, start: text.length, end: text.length + node.length });
      text += node.textContent;
    }
    return { text, nodes };
  }

  let state = emptyState();
  let candidate = null;
  let usingSelectionBar = false;
  let issue = "";
  let damagedRaw;
  let corrupt = false;
  let removed = null;
  let returnFocus = highlightButton;
  function announce(message) {
    status.textContent = message;
    dialogStatus.textContent = message;
    selectionFeedback.textContent = message;
  }

  function renderMarks() {
    for (const mark of article.querySelectorAll("mark[data-personal-id]")) mark.replaceWith(...mark.childNodes);
    const groups = new Map();
    for (const item of state.highlights) {
      if (!groups.has(item.block)) groups.set(item.block, []);
      groups.get(item.block).push(item);
    }
    for (const [key, records] of groups) {
      const block = blocks.get(key);
      if (!block) continue;
      block.element.normalize();
      const content = model(block);
      const items = records.filter((item) => matchesPassage(item, content.text))
        .sort((left, right) => right.start - left.start);
      for (const item of items) {
        for (const part of content.nodes) {
          const start = Math.max(part.start, item.start) - part.start;
          const end = Math.min(part.end, item.end) - part.start;
          if (start >= end) continue;
          part.node.splitText(end);
          const selected = part.node.splitText(start);
          const mark = document.createElement("mark");
          mark.className = "personal-highlight";
          mark.dataset.personalId = item.id;
          selected.replaceWith(mark);
          mark.append(selected);
        }
      }
    }
  }

  function goToPassage(item) {
    const block = blocks.get(item.block);
    if (!block || !matchesPassage(item, model(block).text)) return false;
    block.element.tabIndex = -1;
    returnFocus = block.element;
    if (dialog.open) dialog.close();
    for (let node = block.element.parentElement; node; node = node.parentElement) {
      if (node.tagName === "DETAILS") node.open = true;
    }
    for (const target of article.querySelectorAll(".personal-block-target")) target.classList.remove("personal-block-target");
    block.element.classList.add("personal-block-target");
    block.element.focus({ preventScroll: true });
    const mark = block.element.querySelector(`mark[data-personal-id="${item.id}"]`);
    (mark || block.element).scrollIntoView({ block: "center", behavior: "instant" });
    return true;
  }

  function renderList() {
    const focusedId = document.activeElement?.closest("[data-personal-entry]")?.dataset.personalEntry;
    list.replaceChildren();
    dialog.querySelector("[data-personal-empty]").hidden = Boolean(state.highlights.length) || Boolean(issue);
    count.textContent = issue ? "?" : state.highlights.length ? String(state.highlights.length) : "";
    count.hidden = !issue && state.highlights.length === 0;
    highlightButton.setAttribute("aria-label", issue ? "Highlights, saved count unavailable"
      : state.highlights.length ? `Highlights, ${state.highlights.length} saved` : "Highlights");
    let unmatched = false;
    for (const item of state.highlights) {
      const row = document.createElement("li");
      row.dataset.personalEntry = item.id;
      const quote = document.createElement("blockquote");
      quote.textContent = item.quote;
      const actions = document.createElement("div");
      actions.className = "annotation-actions";
      const go = document.createElement("button");
      go.type = "button";
      go.className = "ui-button";
      go.dataset.goPersonal = "";
      go.textContent = "Go to text";
      const block = blocks.get(item.block);
      const found = block && matchesPassage(item, model(block).text);
      go.disabled = !found;
      go.addEventListener("click", () => {
        if (!goToPassage(item) && refresh()) announce("This passage changed and could not be matched safely. Your saved quote is preserved.");
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "icon-button";
      remove.dataset.removePersonal = "";
      remove.setAttribute("aria-label", "Remove highlight");
      remove.title = "Remove highlight";
      remove.innerHTML = '<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>';
      remove.disabled = Boolean(issue);
      remove.addEventListener("click", async () => {
        let deleted;
        if (await persist((previous) => {
          deleted = previous.highlights.find((entry) => entry.id === item.id);
          return { ...previous, highlights: previous.highlights.filter((entry) => entry.id !== item.id) };
        })) {
          removed = deleted || null;
          undoButton.hidden = !removed;
          announce(deleted ? "Highlight removed. You can undo this removal." : "This highlight was already removed in another tab.");
          (list.querySelector("button:not(:disabled)") || dialog.querySelector("h2")).focus();
        }
      });
      actions.append(go, remove);
      row.append(quote, actions);
      if (!found) {
        unmatched = true;
        const missing = document.createElement("p");
        missing.dataset.missingPassage = "";
        missing.textContent = "This passage could not be matched safely in this version of the lesson. Your saved quote is preserved.";
        row.append(missing);
      }
      list.append(row);
    }
    issuePanel.hidden = !issue && !unmatched;
    issuePanel.querySelector("[data-personal-error]").textContent = issue
      || (unmatched ? "Some saved passages no longer match this lesson. Your quotes are preserved for review." : "");
    issuePanel.querySelector("[data-personal-review-stale]").hidden = Boolean(issue) || !unmatched;
    if (focusedId && dialog.open) {
      const retained = [...list.children].find((row) => row.dataset.personalEntry === focusedId);
      (retained?.querySelector("button:not(:disabled)") || dialog.querySelector("h2")).focus();
    }
  }

  function render(marks = true) {
    issuePanel.querySelector("[data-personal-retry]").hidden = !issue || corrupt;
    issuePanel.querySelector("[data-personal-reset]").hidden = !corrupt;
    saveButton.disabled = Boolean(issue) || !candidate;
    recoveryLink.hidden = !issue;
    undoButton.disabled = Boolean(issue);
    if (marks) renderMarks();
    renderList();
  }

  function failure(error, raw) {
    if (!(error instanceof AnnotationDataError) && !(error instanceof DOMException)) {
      console.error("Unexpected personal-highlight failure", error);
      throw error;
    }
    corrupt = error instanceof AnnotationDataError;
    damagedRaw = raw;
    issue = corrupt
      ? "Personal highlights are damaged or incompatible. Nothing was overwritten. Close My highlights if open, then use Reset damaged highlights in the recovery controls."
      : "This browser could not access or save personal highlights. Your change was not saved. Use Retry highlight storage in the recovery controls.";
    render(false);
    announce(issue);
  }

  function refresh() {
    let raw;
    try {
      raw = storage.getItem(KEY);
      state = decodeState(raw);
      issue = "";
      corrupt = false;
      render();
      return true;
    } catch (error) { failure(error, raw); return false; }
  }

  async function persist(change) {
    let raw;
    try {
      raw = storage.getItem(KEY);
      const next = change(decodeState(raw));
      const writing = storage.setItem(KEY, JSON.stringify(next));
      if (writing && typeof writing.then === "function") await writing;
      state = next;
      issue = "";
      corrupt = false;
      render();
      return true;
    } catch (error) { failure(error, raw); return false; }
  }

  function captureSelection() {
    if (dialog.open || usingSelectionBar) return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount !== 1) {
      if (!selectionBar.contains(document.activeElement)) {
        candidate = null;
        selectionBar.hidden = true;
      }
      return;
    }
    const range = selection.getRangeAt(0);
    const element = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
    const unsupported = () => {
      candidate = null;
      saveButton.disabled = true;
      selectionBar.hidden = true;
    };
    const block = elements.get(element.closest(blockSelector));
    if (!block) {
      unsupported();
      return;
    }
    if (!block.element.contains(range.endContainer)) {
      unsupported();
      saveButton.hidden = true;
      selectionFeedback.textContent = "Select within one paragraph, list item, or table cell.";
      positionSelectionBar(range);
      return;
    }
    const content = model(block);
    const offset = (container, position) => {
      const part = content.nodes.find((entry) => entry.node === container);
      if (part) return part.start + position;
      const before = document.createRange();
      before.selectNodeContents(block.element);
      before.setEnd(container, position);
      return before.toString().length;
    };
    const start = offset(range.startContainer, range.startOffset);
    const end = offset(range.endContainer, range.endOffset);
    const quote = range.toString();
    if (!quote.trim() || content.text.slice(start, end) !== quote) {
      unsupported();
      return;
    }
    candidate = { block: block.key, context: content.text, start, end, quote };
    saveButton.hidden = false;
    saveButton.disabled = Boolean(issue);
    selectionFeedback.textContent = issue;
    positionSelectionBar(range);
  }

  async function saveSelection() {
    usingSelectionBar = false;
    if (!candidate) { announce("Select text in one paragraph, list item, or table cell first."); return; }
    const block = blocks.get(candidate.block);
    if (!block || !matchesPassage(candidate, model(block).text)) {
      announce("The selected passage changed. Select it again before saving.");
      return;
    }
    const record = { ...candidate, id: crypto.randomUUID() };
    if (await persist((previous) => addHighlight(previous, record))) {
      candidate = null;
      selectionBar.hidden = true;
      window.getSelection()?.removeAllRanges();
      announce(window.AI200Sync?.accountBacked ? "Personal highlight saved on this device. It syncs when your account is connected."
        : "Personal highlight saved in this browser.");
    }
  }

  function openReview(trigger, selectedId = null) {
    returnFocus = trigger;
    candidate = null;
    usingSelectionBar = false;
    selectionBar.hidden = true;
    dialogStatus.textContent = "";
    refresh();
    dialog.showModal();
    const selected = [...list.children].find((row) => row.dataset.personalEntry === selectedId);
    selected?.querySelector("button:not(:disabled)")?.focus();
  }
  highlightButton.addEventListener("click", () => openReview(highlightButton));
  issuePanel.querySelector("[data-personal-review-stale]").addEventListener("click", (event) => openReview(event.currentTarget));
  dialog.querySelector("[data-close-personal]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    (returnFocus.checkVisibility() ? returnFocus : highlightButton).focus({ preventScroll: true });
  });
  saveButton.addEventListener("click", saveSelection);
  selectionBar.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("button, a")) return;
    usingSelectionBar = true;
    if (event.pointerType === "mouse") event.preventDefault();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!selectionBar.contains(event.target)) usingSelectionBar = false;
  });
  selectionBar.addEventListener("click", (event) => {
    if (event.target.closest("a")) usingSelectionBar = false;
  });
  const finishSelection = () => {
    setTimeout(() => {
      captureSelection();
    }, 0);
  };
  document.addEventListener("pointerup", finishSelection);
  document.addEventListener("pointercancel", () => {
    usingSelectionBar = false;
    finishSelection();
  });
  document.addEventListener("touchend", finishSelection, { passive: true });
  document.addEventListener("selectionchange", captureSelection);
  window.addEventListener("resize", () => {
    if (!selectionBar.hidden) captureSelection();
  });
  window.addEventListener("scroll", () => {
    if (!selectionBar.hidden) captureSelection();
  }, { passive: true });
  window.visualViewport?.addEventListener("resize", () => {
    if (!selectionBar.hidden) captureSelection();
  });
  window.visualViewport?.addEventListener("scroll", () => {
    if (!selectionBar.hidden) captureSelection();
  });
  document.addEventListener("keydown", (event) => {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === "h"
      && !document.querySelector("dialog[open]")) {
      event.preventDefault();
      saveSelection();
    }
    if (event.key === "Escape" && !selectionBar.hidden) {
      candidate = null;
      usingSelectionBar = false;
      selectionBar.hidden = true;
      window.getSelection()?.removeAllRanges();
    }
  });
  article.addEventListener("click", (event) => {
    const mark = event.target.closest("mark[data-personal-id]");
    if (mark && !mark.closest("a") && window.getSelection()?.isCollapsed) {
      const block = mark.closest("[data-personal-block]");
      block.tabIndex = -1;
      openReview(block, mark.dataset.personalId);
    }
  });
  issuePanel.querySelector("[data-personal-retry]").addEventListener("click", () => {
    if (refresh()) announce("Personal-highlight storage is available again. Unsaved selections were not stored automatically.");
  });
  issuePanel.querySelector("[data-personal-reset]").addEventListener("click", () => {
    issuePanel.querySelector("[data-personal-confirm]").hidden = false;
    issuePanel.querySelector("[data-personal-confirm-reset]").focus();
  });
  issuePanel.querySelector("[data-personal-cancel-reset]").addEventListener("click", () => {
    issuePanel.querySelector("[data-personal-confirm]").hidden = true;
    issuePanel.querySelector("[data-personal-reset]").focus();
  });
  issuePanel.querySelector("[data-personal-confirm-reset]").addEventListener("click", async () => {
    try {
      if (storage.getItem(KEY) !== damagedRaw) {
        refresh();
        announce("Highlight storage changed. Review it before resetting.");
        return;
      }
      await storage.setItem(KEY, JSON.stringify(emptyState()));
      removed = null;
      undoButton.hidden = true;
      issuePanel.querySelector("[data-personal-confirm]").hidden = true;
      refresh();
      announce("Personal highlights for this lesson were reset. Other saved study data was not changed.");
      highlightButton.focus();
    } catch (error) { failure(error, damagedRaw); }
  });
  undoButton.addEventListener("click", async () => {
    if (removed && await persist((previous) => addHighlight(previous, removed))) {
      removed = null;
      undoButton.hidden = true;
      announce("Highlight restored.");
      dialog.querySelector("h2").focus();
    }
  });
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === null) refresh();
  });
  window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
  highlightButton.hidden = false;
  refresh();
  jumpToLinkedHighlight = () => {
    const hash = location.hash.slice(1);
    if (!hash.startsWith(linkPrefix)) return;
    const id = hash.slice(linkPrefix.length);
    if (!/^[a-zA-Z0-9-]+$/.test(id)) return;
    refresh();
    const item = state.highlights.find((entry) => entry.id === id);
    if (!issue && item && goToPassage(item)) return;
    if (!dialog.open) openReview(menu, id);
    if (!issue) announce(item ? "This passage no longer matches. Your saved quote is still available below the Highlights heading."
      : "This highlight is no longer saved here.");
  };
  window.addEventListener("hashchange", jumpToLinkedHighlight);
  if (document.readyState === "complete") jumpToLinkedHighlight();
  else window.addEventListener("load", jumpToLinkedHighlight, { once: true });
}());
