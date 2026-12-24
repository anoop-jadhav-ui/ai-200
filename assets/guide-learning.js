(async function () {
  "use strict";

  const KEY = "ai200.learning.v1";
  class LearningDataError extends Error {}
  const emptyState = () => ({ schema: 1, completed: [], lastLesson: null, highlights: true });

  function decodeState(raw, lessons) {
    if (raw === null) return emptyState();
    let value;
    try { value = JSON.parse(raw); }
    catch (error) { throw new LearningDataError("Learning progress is not valid JSON.", { cause: error }); }
    const known = new Set(lessons.map((lesson) => lesson.id));
    if (!value || value.schema !== 1 || !Array.isArray(value.completed)
      || value.completed.some((id) => !known.has(id))
      || new Set(value.completed).size !== value.completed.length
      || !(value.lastLesson === null || known.has(value.lastLesson))
      || typeof value.highlights !== "boolean") {
      throw new LearningDataError("Learning progress has an invalid or incompatible structure.");
    }
    return value;
  }

  function setComplete(state, id, enabled) {
    const completed = state.completed.filter((entry) => entry !== id);
    if (enabled) completed.push(id);
    return { ...state, completed };
  }

  function continuation(state, lessons) {
    const last = lessons.find((lesson) => lesson.id === state.lastLesson);
    if (last && !state.completed.includes(last.id)) return last;
    const start = last ? lessons.indexOf(last) + 1 : 0;
    const ordered = [...lessons.slice(start), ...lessons.slice(0, start)];
    return ordered.find((lesson) => !state.completed.includes(lesson.id)) || last || lessons[0];
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { KEY, emptyState, decodeState, setComplete, continuation, LearningDataError };
  }
  if (typeof document === "undefined") return;
  const metadata = document.getElementById("guide-learning-data");
  if (!metadata) return;
  let config;
  try {
    config = JSON.parse(metadata.textContent);
    if (!Array.isArray(config.lessons) || !config.lessons.length) throw new Error("Missing lesson metadata");
  } catch (error) {
    console.error("Learning controls could not start", error);
    const warning = document.createElement("p");
    warning.setAttribute("role", "alert");
    warning.textContent = "Learning controls could not start. Content and lesson links remain available.";
    document.querySelector(".study-article").prepend(warning);
    return;
  }

  if (config.current === "02-study-guide.html" && location.hash) {
    try {
      const section = decodeURIComponent(location.hash.slice(1));
      const target = config.sections[section];
      if (config.lessons.some((lesson) => lesson.path === target)) {
        document.documentElement.dataset.guideRedirecting = "true";
        location.replace(`${target}${location.search}#${encodeURIComponent(section)}`);
        return;
      }
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
      const warning = document.createElement("p");
      warning.setAttribute("role", "alert");
      warning.textContent = "This old guide link has an invalid fragment. Choose a lesson below.";
      document.querySelector(".study-article").prepend(warning);
    }
  }

  const current = config.lessons.find((lesson) => lesson.id === config.lesson);
  const panels = [...document.querySelectorAll("[data-learning-panel]")];
  if (!panels.length) {
    const storage = document.createElement("div");
    storage.className = "learning-storage";
    storage.innerHTML = `<p class="learning-issue" role="alert" hidden></p>
      <button type="button" class="ui-button" data-learning-retry hidden>Retry progress storage</button>
      <button type="button" class="ui-button" data-learning-reset hidden>Reset damaged progress</button>
      <div data-learning-confirm hidden><p>Delete lesson completion in this browser?
      Bookmarks and exam attempts will not be changed.</p>
      <button type="button" data-learning-confirm-reset>Delete learning progress</button>
      <button type="button" data-learning-cancel-reset>Cancel</button></div>`;
    (document.querySelector("[data-lesson-controls]") || document.querySelector(".study-article")).prepend(storage);
    panels.push(storage);
  }
  let state = emptyState();
  let issue = "";
  let sessionIssue = false;
  let corrupt = false;
  let saving = false;
  const complete = document.querySelector("[data-complete-lesson]");
  const highlight = document.querySelector("[data-highlight-review]");
  function decorateControl(control, path) {
    if (!control) return;
    const label = document.createElement("span");
    label.dataset.learningLabel = "";
    label.textContent = control.textContent;
    control.innerHTML = `<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"></path></svg>`;
    control.append(label);
  }
  decorateControl(complete, "M4 12l5 5L20 6");
  decorateControl(highlight, "m9 11 8-8 4 4-8 8m-4-4 4 4-3 3H6v-4zM3 21h9");
  for (const panel of panels) decorateControl(panel.querySelector("[data-continue-learning]"), "M4 12h16m-6-6 6 6-6 6");
  const completionFeedback = complete && document.createElement("p");
  if (complete) {
    completionFeedback.setAttribute("role", "status");
    complete.after(completionFeedback);
    complete.disabled = true;
    complete.hidden = false;
    completionFeedback.textContent = "Loading saved completion...";
    document.querySelector("[data-learning-status]").textContent = completionFeedback.textContent;
  }
  let storage;
  try {
    storage = await (window.AI200Sync?.ready || Promise.resolve(localStorage));
  } catch (error) {
    console.error("Learning storage could not start", error);
    issue = "Saved progress could not be loaded. Reload to try again.";
    sessionIssue = true;
    render();
    return;
  }

  function renderCompletionFeedback() {
    if (!complete) return;
    complete.disabled = saving || Boolean(issue);
    completionFeedback.textContent = saving ? "Saving progress..." : issue;
    completionFeedback.hidden = !completionFeedback.textContent;
  }

  function render() {
    for (const panel of panels) {
      const status = panel.querySelector("[data-overall-progress]");
      if (status) status.textContent = issue ? "Saved progress is unavailable."
        : `${state.completed.length} of ${config.lessons.length} lessons complete (${Math.round(state.completed.length / config.lessons.length * 100)}%).`;
      const progress = panel.querySelector("progress");
      if (progress) {
        progress.hidden = Boolean(issue);
        progress.value = state.completed.length / config.lessons.length * 100;
      }
      const link = panel.querySelector("[data-continue-learning]");
      if (link) {
        link.hidden = sessionIssue;
        const next = continuation(state, config.lessons);
        link.href = next.path;
        link.querySelector("[data-learning-label]").textContent = `${state.completed.length === config.lessons.length ? "Review" : state.lastLesson ? "Continue" : "Start"}: ${next.title}`;
      }
      panel.querySelector(".learning-issue").textContent = issue;
      panel.querySelector(".learning-issue").hidden = !issue;
      panel.querySelector("[data-learning-retry]").hidden = !issue || corrupt || sessionIssue;
      panel.querySelector("[data-learning-reset]").hidden = !corrupt;
    }
    for (const group of document.querySelectorAll("[data-learning-group], [data-learning-track]")) {
      const members = new Set([...group.querySelectorAll("[data-lesson-badge]")].map((badge) => badge.dataset.lessonBadge));
      const lessons = config.lessons.filter((lesson) => members.has(lesson.id));
      const count = lessons.filter((lesson) => state.completed.includes(lesson.id)).length;
      group.querySelector("[data-group-progress]").textContent = issue ? "Progress unavailable until storage is recovered."
        : `${count} of ${lessons.length} lessons complete (${Math.round(count / lessons.length * 100)}%).`;
      group.querySelector("progress").hidden = Boolean(issue);
      group.querySelector("progress").value = count;
    }
    for (const badge of document.querySelectorAll("[data-lesson-badge]")) {
      const done = state.completed.includes(badge.dataset.lessonBadge);
      badge.textContent = issue ? "Completion unavailable" : done ? "Complete" : "";
      badge.hidden = !issue && !done;
      badge.dataset.complete = String(!issue && done);
    }
    if (current) {
      const done = state.completed.includes(current.id);
      const group = config.lessons.filter((lesson) => lesson.group === current.group);
      const count = group.filter((lesson) => state.completed.includes(lesson.id)).length;
      document.querySelector("[data-learning-status]").textContent = sessionIssue ? issue
        : issue ? "Saved completion is unavailable. Recover storage before changing it."
        : `${done ? "Complete" : "Not complete"} - Chapter ${count}/${group.length} complete`;
      complete.querySelector("[data-learning-label]").textContent = done ? "Mark incomplete" : "Mark complete";
      complete.setAttribute("aria-pressed", String(done));
      renderCompletionFeedback();
    }
  }

  function failure(error) {
    if (!(error instanceof LearningDataError) && !(error instanceof DOMException)) {
      console.error("Unexpected learning-storage error", error);
      throw error;
    }
    sessionIssue = false;
    corrupt = error instanceof LearningDataError;
    issue = corrupt
      ? "Learning progress is damaged or incompatible. It has not been overwritten. Reset it explicitly below; bookmarks and exams are separate."
      : "This browser could not access or save learning progress. Changes were not saved. Retry storage below.";
    render();
  }

  async function persist(change, reset = false) {
    if (saving) return false;
    saving = true;
    renderCompletionFeedback();
    try {
      const previous = reset ? emptyState() : decodeState(storage.getItem(KEY), config.lessons);
      const next = change(previous);
      const writing = storage.setItem(KEY, JSON.stringify(next));
      if (writing && typeof writing.then === "function") await writing;
      state = next;
      issue = "";
      sessionIssue = false;
      corrupt = false;
      render();
      return true;
    } catch (error) { failure(error); return false; }
    finally {
      saving = false;
      renderCompletionFeedback();
    }
  }

  function refresh() {
    try {
      state = decodeState(storage.getItem(KEY), config.lessons);
      sessionIssue = false;
      issue = "";
      corrupt = false;
      render();
      return true;
    } catch (error) {
      if (window.AI200Sync?.state === "unreachable") {
        sessionIssue = true;
        issue = "Saved progress could not be loaded. Reconnect or sign in when you’re back online.";
        render();
      } else failure(error);
      return false;
    }
  }

  complete?.addEventListener("click", () => {
    persist((previous) => setComplete(previous, current.id, !previous.completed.includes(current.id)));
  });
  for (const panel of panels) {
    panel.querySelector("[data-learning-retry]").addEventListener("click", () => persist((previous) => previous));
    panel.querySelector("[data-learning-reset]").addEventListener("click", () => {
      panel.querySelector("[data-learning-confirm]").hidden = false;
      panel.querySelector("[data-learning-confirm-reset]").focus();
    });
    panel.querySelector("[data-learning-cancel-reset]").addEventListener("click", () => {
      panel.querySelector("[data-learning-confirm]").hidden = true;
      panel.querySelector("[data-learning-reset]").focus();
    });
    panel.querySelector("[data-learning-confirm-reset]").addEventListener("click", async () => {
      if (await persist(() => emptyState(), true)) {
        panel.querySelector("[data-learning-confirm]").hidden = true;
        (complete || panel.querySelector("[data-continue-learning]"))?.focus();
      }
    });
  }
  if (refresh() && current && state.lastLesson !== current.id) {
    await persist((previous) => ({ ...previous, lastLesson: current.id }));
  }
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === null) refresh();
  });
  window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
}());
