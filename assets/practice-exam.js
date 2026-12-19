(function () {
  "use strict";

  const DOMAIN_NAMES = {
    C: "Containers",
    D: "AI data services",
    I: "Integration",
    S: "Security and observability",
  };
  class QuestionBankError extends Error {}

  function grade(questions, answers) {
    const domains = {};
    const items = questions.map((question) => {
      const selected = answers[question.id] || [];
      const correct = selected.length === question.correct.length
        && new Set(selected).size === selected.length
        && selected.every((option) => question.correct.includes(option));
      const status = !selected.length ? "unanswered"
        : selected.length !== question.required ? "incomplete"
          : correct ? "correct" : "incorrect";
      const domain = question.objectives[0][0];
      domains[domain] ||= { correct: 0, total: 0 };
      domains[domain].total += 1;
      domains[domain].correct += Number(correct);
      return { id: question.id, selected: [...selected], correct, status };
    });
    const correct = items.filter((item) => item.correct).length;
    return {
      correct,
      total: questions.length,
      percentage: questions.length ? Math.round(100 * correct / questions.length) : 0,
      domains,
      items,
    };
  }

  function validAttempt(value, bank) {
    if (!value || value.schema !== 1 || value.bankVersion !== bank.version
      || typeof value.attemptId !== "string" || !value.attemptId
      || !["active", "submitted"].includes(value.status)
      || !Number.isInteger(value.index) || value.index < 0 || value.index >= bank.questions.length
      || !Number.isFinite(value.startedAt) || value.startedAt < 0
      || !value.answers || typeof value.answers !== "object" || Array.isArray(value.answers)
      || !Array.isArray(value.flagged) || new Set(value.flagged).size !== value.flagged.length) {
      return false;
    }
    if (value.status === "active" ? value.submittedAt !== null
      : !Number.isFinite(value.submittedAt) || value.submittedAt < value.startedAt) {
      return false;
    }
    const byId = new Map(bank.questions.map((question) => [question.id, question]));
    return value.flagged.every((id) => byId.has(id))
      && Object.entries(value.answers).every(([id, selected]) => {
        const question = byId.get(id);
        return question && Array.isArray(selected) && selected.length <= question.required
          && new Set(selected).size === selected.length
          && selected.every((choice) => question.options.some((option) => option.id === choice));
      });
  }

  function parseOptionParagraph(html) {
    const parts = html.trim().split(/<br\s*\/?>/i).map((part) => part.trim());
    const matches = parts.map((part) => part.match(/^([A-E])\.\s+([\s\S]+)$/));
    if (!matches.some(Boolean)) return null;
    if (!matches.every(Boolean)) throw new QuestionBankError("An option paragraph mixes choices and other text.");
    return matches.map((match) => ({ id: match[1], html: match[2] }));
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { grade, validAttempt, parseOptionParagraph };
  }
  if (typeof document === "undefined") return;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }

  function readBank(article, metadata) {
    const children = [...article.children];
    const entries = children.map((node, index) => {
      const match = node.tagName === "H3"
        && node.textContent.trim().match(/^(Q(\d+)|S(\d+\.\d+))(?: - Choose TWO)?$/);
      return match ? { node, index, id: match[2] || match[3] } : null;
    }).filter(Boolean);
    const keys = new Map();
    article.querySelectorAll("table tr").forEach((row) => {
      const cells = [...row.cells];
      if (cells.length < 5 || !/^\d+(?:\.\d+)?$/.test(cells[0].textContent.trim())
        || !/^[A-E](?:, [A-E])*$/.test(cells[1].textContent.trim())) return;
      const id = cells[0].textContent.trim();
      if (keys.has(id)) throw new QuestionBankError(`Duplicate answer key for question ${id}.`);
      keys.set(id, {
        correct: cells[1].textContent.trim().split(", "),
        objectives: cells[2].textContent.trim().split(", "),
        explanation: cells[3].innerHTML,
        remediation: cells[4].innerHTML,
      });
    });
    const questions = entries.map(({ node, index, id }) => {
      const stem = [];
      const options = [];
      for (let cursor = index + 1; cursor < children.length; cursor += 1) {
        const child = children[cursor];
        if (/^H[123]$/.test(child.tagName) || child.tagName === "HR") break;
        const choices = child.tagName === "P" ? parseOptionParagraph(child.innerHTML) : null;
        if (choices) options.push(...choices);
        else stem.push(child.outerHTML);
      }
      let context = "";
      for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
        const previous = children[cursor];
        const shared = previous.tagName === "H3"
          && previous.textContent.trim().match(/^Shared scenario for Q(\d+)[-\u2013]Q(\d+)$/i);
        const caseHeading = previous.tagName === "H2"
          && previous.textContent.trim().match(/^Case (\d+) - /);
        const applies = shared && Number(id) >= Number(shared[1]) && Number(id) <= Number(shared[2])
          || caseHeading && id.startsWith(`${caseHeading[1]}.`);
        if (applies) {
          const contextHeading = previous.cloneNode(true);
          contextHeading.removeAttribute("id");
          context = contextHeading.outerHTML;
          for (let next = cursor + 1; next < children.length; next += 1) {
            if (/^H[123]$/.test(children[next].tagName)) break;
            context += children[next].outerHTML;
          }
          break;
        }
        if (previous.tagName === "H2") break;
      }
      const key = keys.get(id);
      const required = node.textContent.includes("Choose TWO") ? 2 : 1;
      if (!key || !stem.length || ![4, 5].includes(options.length)
        || new Set(options.map((option) => option.id)).size !== options.length
        || key.correct.length !== required
        || !key.correct.every((choice) => options.some((option) => option.id === choice))
        || !key.objectives.every((objective) => /^[CDIS]\d+$/.test(objective))) {
        throw new QuestionBankError(`Question ${id} does not have a valid question/options/key mapping.`);
      }
      return { id, anchor: node.id, label: node.textContent.trim(), required,
        stem: stem.join(""), options, context, ...key };
    });
    if (questions.length !== Number(metadata.examCount)
      || keys.size !== questions.length || new Set(questions.map((question) => question.id)).size !== questions.length) {
      throw new QuestionBankError("The number of questions and answer keys does not match.");
    }
    const coverage = metadata.examKind === "cases"
      ? article.querySelector(".table-wrap")?.outerHTML || "" : "";
    return {
      id: metadata.examId,
      version: metadata.examVersion,
      name: metadata.examName || article.querySelector("h1").textContent,
      title: article.querySelector("h1").textContent,
      heading: article.querySelector("h1").outerHTML,
      questions,
      coverage,
    };
  }

  function initialize(article) {
    const source = article.querySelector("template[data-exam-source]")?.content || article;
    const bank = readBank(source, article.dataset);
    const storageKey = `ai200.practice.v1:${bank.id}`;
    let attempt = null;
    let view = "start";
    let launched = false;
    let hasSaved = false;
    let storageAvailable = true;
    let storageWarning = "";
    let timer = null;
    let reviewFilter = "all";
    let resultFilter = "all";
    const linkedQuestion = bank.questions.findIndex((question) => `#${question.anchor}` === window.location.hash);

    function storageFailure(error) {
      if (!(error instanceof DOMException)
        || !["SecurityError", "QuotaExceededError", "NS_ERROR_DOM_QUOTA_REACHED"].includes(error.name)) {
        throw error;
      }
      storageAvailable = false;
      storageWarning = "This browser cannot save your attempt locally. Keep this page open; closing or reloading it can lose your progress.";
    }

    try {
      const raw = window.localStorage.getItem(storageKey);
      hasSaved = raw !== null;
      if (raw !== null) {
        let candidate;
        try {
          candidate = JSON.parse(raw);
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
          storageWarning = "The saved attempt is unreadable. Start a new attempt to replace it.";
        }
        if (candidate) {
          if (validAttempt(candidate, bank)) attempt = candidate;
          else storageWarning = "The saved attempt is incompatible with this question set. Start a new attempt to replace it.";
        } else if (!storageWarning) {
          storageWarning = "The saved attempt is invalid. Start a new attempt to replace it.";
        }
      }
    } catch (error) {
      storageFailure(error);
    }
    if (attempt?.status === "submitted") view = "results";

    function persist() {
      if (!storageAvailable) return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(attempt));
        hasSaved = true;
        storageWarning = "";
      } catch (error) {
        storageFailure(error);
      }
    }

    function elapsed() {
      const seconds = Math.max(0, Math.floor(((attempt.submittedAt || Date.now()) - attempt.startedAt) / 1000));
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor(seconds % 3600 / 60);
      return `${hours ? `${hours}:` : ""}${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    }

    function counts() {
      let answered = 0;
      let incomplete = 0;
      bank.questions.forEach((question) => {
        const length = (attempt.answers[question.id] || []).length;
        answered += Number(length === question.required);
        incomplete += Number(length > 0 && length < question.required);
      });
      return { answered, incomplete, unanswered: bank.questions.length - answered - incomplete };
    }

    function warnings() {
      const message = attempt?.status === "submitted" ? "This attempt is complete. Your submitted answers are locked."
        : attempt ? "Progress saved in this browser. Elapsed time includes time away."
          : "Your progress will save in this browser when local storage is available.";
      return `<p class="exam-storage ${storageWarning ? "exam-warning" : ""}" data-storage-message ${storageWarning ? 'role="alert"' : ""}>${escapeHTML(storageWarning || message)}</p>`;
    }

    const actionPaths = {
      new: "m9 5 10 7-10 7z",
      resume: "m9 5 10 7-10 7z",
      previous: "M20 12H4m6-6-6 6 6 6",
      next: "M4 12h16m-6-6 6 6-6 6",
      return: "M20 12H4m6-6-6 6 6 6",
      flag: "M5 21V3h14l-3 5 3 5H5",
      clear: "m4 13 9-9 7 7-9 9H8zM9 8l7 7M11 20h10",
      review: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
      confirm: "m4 12 5 5L20 6",
      submit: "m4 12 5 5L20 6",
    };
    function button(action, label, extra = "") {
      const path = actionPaths[action];
      const content = path
        ? `<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"></path></svg><span data-action-label>${label}</span>`
        : label;
      return `<button type="button" data-action="${action}" ${extra}>${content}</button>`;
    }

    function header() {
      const progress = counts();
      return `<div class="exam-toolbar">
        <span><strong data-answered>${progress.answered}</strong> / ${bank.questions.length} answered</span>
        <span><strong data-flagged>${attempt.flagged.length}</strong> flagged</span>
        <span class="exam-clock">Elapsed <time data-elapsed>${elapsed()}</time></span>
        ${button("review", "Review and submit")}
        <progress data-exam-progress value="${progress.answered}" max="${bank.questions.length}" aria-label="Questions answered"></progress>
      </div>${warnings()}`;
    }

    function questionGrid() {
      const buttons = bank.questions.map((question, index) => {
        const selected = attempt.answers[question.id] || [];
        const complete = selected.length === question.required;
        const flagged = attempt.flagged.includes(question.id);
        if (["review", "confirm"].includes(view) && (
          reviewFilter === "unfinished" && complete || reviewFilter === "flagged" && !flagged
        )) return "";
        return button("question", String(index + 1),
          `data-index="${index}" class="${complete ? "is-answered" : selected.length ? "is-incomplete" : ""} ${flagged ? "is-flagged" : ""}" aria-label="Question ${index + 1}, ${complete ? "answered" : selected.length ? "incomplete" : "unanswered"}${flagged ? ", flagged" : ""}" ${view === "question" && attempt.index === index ? 'aria-current="step"' : ""}`);
      }).join("");
      return `<nav class="exam-question-nav" aria-label="Question navigator"><p class="exam-help">Filled = answered &middot; F = flagged<br>Choose a number to revisit.</p><div class="exam-question-grid">${buttons || '<p class="exam-empty">No questions match this filter.</p>'}</div></nav>`;
    }

    function phaseSteps(phase) {
      return `<ol class="exam-phase-steps" aria-label="Attempt stages">${["Answer", "Review", "Results"].map((label, index) =>
        `<li${index === phase ? ' aria-current="step"' : ""}><span>${index + 1}</span>${label}</li>`).join("")}</ol>`;
    }

    function compactHeading() {
      return `<div class="exam-compact-heading">${bank.heading}<a href="12-exam-center.html">Change paper &rarr;</a></div>`;
    }

    function startScreen() {
      return `<section class="exam-hero"><span class="section-pill">INTERACTIVE EXAM / ANSWERS LOCKED</span>
        <h1>${escapeHTML(bank.name)}</h1>
        <p class="exam-lead">Make your choices. Review your work.<br>Unlock every answer and explanation <strong>only when you submit.</strong></p>
        <div class="exam-actions">${attempt ? button("resume", "Resume attempt", 'class="exam-primary"') : ""}
        ${button("new", attempt ? "Start a new attempt" : "Start exam", !attempt ? 'class="exam-primary"' : "")}
        ${attempt && linkedQuestion >= 0 && linkedQuestion !== attempt.index ? button("linked", "Resume at linked question") : ""}
        <a class="ui-button" href="12-exam-center.html">Choose another paper</a></div>
        <div class="center-metrics"><span><strong>${bank.questions.length}</strong> questions</span><span><strong>1</strong> point per question</span><span><strong>0</strong> answers revealed early</span></div>
        ${attempt ? `<p class="saved-attempt-note">Saved attempt / ${counts().answered} answered / ${attempt.flagged.length} flagged</p>` : ""}
        ${warnings()}</section>
        ${phaseSteps(0)}
        <div class="exam-start-rules"><div><strong>Choose carefully</strong><p>Radio buttons select one answer. Choose TWO uses checkboxes and requires both correct choices.</p></div>
        <div><strong>Stay in control</strong><p>Navigate freely, clear answers, or flag questions. Your final submission requires confirmation.</p></div>
        <div><strong>Learn from the finish</strong><p>Get a raw score, domain breakdown, and your answer alongside the correct answer and reasoning.</p></div></div>
        <details class="exam-instructions"><summary>Scoring, timing, and how this differs from Microsoft</summary>
        <p>One point per item. Multiple-answer scoring is exact-set; incomplete and unanswered questions earn zero. The timer shows elapsed time and does not auto-submit.</p>
        <p>This is original exam-style practice, not Microsoft's exam software, scaled scoring, or a full simulation of every question type and section restriction. A score is not a pass prediction.</p>
        <p><a href="https://aka.ms/examdemo" target="_blank" rel="noopener noreferrer">Official exam sandbox</a> &middot; <a href="https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience" target="_blank" rel="noopener noreferrer">Official exam experience</a></p></details>
        ${bank.coverage ? `<details><summary>View the service-by-service coverage map</summary>${bank.coverage}</details>` : ""}`;
    }

    function questionScreen() {
      const question = bank.questions[attempt.index];
      const selected = attempt.answers[question.id] || [];
      return `${compactHeading()}${phaseSteps(0)}${header()}<div class="exam-workspace"><div class="exam-question-column">
        <p class="exam-position">Question ${attempt.index + 1} of ${bank.questions.length} &middot; ${escapeHTML(question.label)}</p>
        <section class="exam-question" id="${escapeHTML(question.anchor)}">
          <div class="exam-question-heading"><h2 tabindex="-1" data-exam-focus>${escapeHTML(question.label)}</h2><span class="answer-type-badge">${question.required === 2 ? "MULTIPLE ANSWER" : "SINGLE ANSWER"}</span></div>
          ${question.context ? `<aside class="exam-context" aria-label="Scenario context">${question.context}</aside>` : ""}
          <div class="exam-stem">${question.stem}</div>
          <fieldset class="exam-options"><legend>${question.required === 2 ? "Choose TWO answers" : "Choose ONE answer"}</legend>
          ${question.options.map((option) => `<label class="exam-option">
            <input type="${question.required === 2 ? "checkbox" : "radio"}" name="exam-answer" value="${option.id}" ${selected.includes(option.id) ? "checked" : ""}>
            <span class="exam-option-letter">${option.id}.</span><span>${option.html}</span></label>`).join("")}</fieldset>
          <p class="exam-help" data-selection-help></p>
          <div class="exam-actions">${button("flag", attempt.flagged.includes(question.id) ? "Unflag question" : "Flag for review", `aria-pressed="${attempt.flagged.includes(question.id)}"`)}
          ${button("clear", "Clear answer")}</div>
        </section>
        <div class="exam-actions exam-pagination">${button("previous", "Previous", attempt.index === 0 ? "disabled" : "")}
        ${attempt.index + 1 === bank.questions.length ? button("review", "Review and submit", 'class="exam-primary"') : button("next", "Next", 'class="exam-primary"')}</div>
        </div><aside class="exam-map-panel"><details open><summary>Question map</summary>${questionGrid()}</details></aside></div>`;
    }

    function reviewScreen(confirming) {
      const progress = counts();
      return `${compactHeading()}${phaseSteps(1)}${header()}
        <h2 tabindex="-1" data-exam-focus>${confirming ? "Submit this attempt?" : "Review your attempt"}</h2>
        <div class="exam-summary-counts"><span>${progress.answered} answered</span><span>${progress.unanswered} unanswered</span><span>${progress.incomplete} incomplete</span><span>${attempt.flagged.length} flagged</span></div>
        <p>${confirming ? "Submitting locks this attempt and reveals the results and reasoning. You cannot change its answers afterward." : "Check unanswered, incomplete, and flagged questions. No answers or explanations are revealed here."}</p>
        <p class="exam-notice">Unanswered questions and incomplete Choose TWO selections earn zero. Multi-select scoring is all-or-nothing for these practice questions.</p>
        <div class="exam-actions">${confirming
          ? button("review", "Back to review") + button("submit", "Submit and show results", 'class="exam-primary"')
          : button("return", "Return to question") + button("confirm", "Submit exam", 'class="exam-primary"')}</div>
        ${!confirming ? `<div class="exam-filters" aria-label="Filter question map">${[["all", "All questions"], ["unfinished", "Unanswered / incomplete"], ["flagged", "Flagged"]].map(([value, label]) => button("review-filter", label, `data-filter="${value}" aria-pressed="${reviewFilter === value}"`)).join("")}</div>` : ""}
        ${questionGrid()}`;
    }

    function resultsScreen() {
      const result = grade(bank.questions, attempt.answers);
      const statusNames = { correct: "Correct", incorrect: "Incorrect", unanswered: "Unanswered", incomplete: "Incomplete selection" };
      const guideHome = location.protocol === "file:" ? "index.html" : "./";
      return `${compactHeading()}${phaseSteps(2)}<h2 tabindex="-1" data-exam-focus>Results and explanations</h2>
        <div class="result-overview"><div class="score-ring" style="--score:${result.percentage}%" role="img" aria-label="${result.percentage} percent correct"><span>${result.percentage}%</span></div>
        <div class="exam-score"><span class="section-pill">ATTEMPT COMPLETE</span><strong>${result.correct} / ${result.total}</strong><span>questions correct &middot; elapsed ${elapsed()}</span></div></div>
        <p class="exam-notice">Practice score only, not Microsoft's scaled score or a pass prediction. One point per item, exact-set scoring for multiple answers. Answers are now locked.</p>
        ${warnings()}
        <div class="table-wrap"><table class="exam-domains"><thead><tr><th>Domain (first mapped objective)</th><th>Correct</th><th>Percentage</th></tr></thead><tbody>${Object.entries(DOMAIN_NAMES).filter(([domain]) => result.domains[domain]).map(([domain, name]) => {
          const score = result.domains[domain];
          return `<tr><td>${name}<meter min="0" max="${score.total}" value="${score.correct}" aria-label="${name}: ${score.correct} of ${score.total} correct"></meter></td><td>${score.correct} / ${score.total}</td><td>${Math.round(100 * score.correct / score.total)}%</td></tr>`;
        }).join("")}</tbody></table></div>
        <p>${result.items.filter((item) => item.status === "incorrect").length} incorrect &middot;
        ${result.items.filter((item) => item.status === "unanswered").length} unanswered &middot;
        ${result.items.filter((item) => item.status === "incomplete").length} incomplete.
        <a href="${guideHome}">Revisit the study guide</a> and follow the lesson, lab, and source links below.</p>
        <div class="exam-actions">${button("new", "Start a new attempt")}</div>
        <h2>Every answer, explained</h2>
        <div class="exam-filters" aria-label="Filter answer review">${[["all", "All answers"], ["missed", "Incorrect / unfinished"], ["flagged", "Flagged"]].map(([value, label]) => button("result-filter", label, `data-filter="${value}" aria-pressed="${resultFilter === value}"`)).join("")}</div>
        <div class="exam-actions result-disclosure-actions">${button("expand-results", "Expand all explanations")}${button("collapse-results", "Collapse all explanations")}</div>
        <p class="exam-help" data-result-count role="status"></p>
        <div class="exam-feedback">${bank.questions.map((question, index) => {
          const item = result.items[index];
          return `<details class="exam-result ${item.correct ? "result-correct" : "result-incorrect"}" data-result-status="${item.status}" data-result-flagged="${attempt.flagged.includes(question.id)}" open id="${escapeHTML(question.anchor)}">
            <summary>${escapeHTML(question.label)} &mdash; ${statusNames[item.status]}${attempt.flagged.includes(question.id) ? " (flagged)" : ""}</summary>
            ${question.context ? `<aside class="exam-context" aria-label="Scenario context">${question.context}</aside>` : ""}
            <div class="exam-stem">${question.stem}</div>
            <p><strong>Your answer:</strong> ${item.selected.length ? item.selected.join(", ") : "No answer"}<br>
            <strong>Correct answer:</strong> ${question.correct.join(", ")}</p>
            <ul class="exam-result-options">${question.options.map((option) => `<li class="${question.correct.includes(option.id) ? "correct-option" : ""}">
              <strong>${option.id}.</strong> ${option.html}
              ${question.correct.includes(option.id) ? '<span class="exam-option-tag">Correct</span>' : ""}
              ${item.selected.includes(option.id) ? '<span class="exam-option-tag">Your choice</span>' : ""}</li>`).join("")}</ul>
            <h3>Reasoning</h3><div class="exam-reasoning">${question.explanation}</div>
            <p><strong>Objectives:</strong> ${question.objectives.join(", ")}<br><strong>Remediation:</strong> ${question.remediation}</p>
          </details>`;
        }).join("")}</div>`;
    }

    function refreshProgress() {
      if (view !== "question") return;
      const question = bank.questions[attempt.index];
      const selected = attempt.answers[question.id] || [];
      article.querySelectorAll('input[name="exam-answer"]').forEach((input) => {
        input.disabled = question.required > 1 && selected.length === question.required && !input.checked;
      });
      article.querySelector("[data-selection-help]").textContent = question.required === 2
        ? `${selected.length} of 2 selected. Deselect a choice before replacing it.`
        : "Select one answer. Use Clear answer if you want to leave this question unanswered.";
      const progress = counts();
      article.querySelector("[data-answered]").textContent = progress.answered;
      article.querySelector("[data-exam-progress]").value = progress.answered;
      article.querySelector("[data-flagged]").textContent = attempt.flagged.length;
      const flag = article.querySelector('[data-action="flag"]');
      flag.querySelector("[data-action-label]").textContent = attempt.flagged.includes(question.id) ? "Unflag question" : "Flag for review";
      flag.setAttribute("aria-pressed", String(attempt.flagged.includes(question.id)));
      const oldNavigator = article.querySelector(".exam-question-nav");
      oldNavigator.outerHTML = questionGrid();
      const message = article.querySelector("[data-storage-message]");
      if (storageWarning) {
        message.textContent = storageWarning;
        message.classList.add("exam-warning");
        message.setAttribute("role", "alert");
      }
    }

    function filterResults() {
      const items = [...article.querySelectorAll(".exam-result")];
      items.forEach((item) => {
        item.hidden = resultFilter === "missed" && item.dataset.resultStatus === "correct"
          || resultFilter === "flagged" && item.dataset.resultFlagged !== "true";
      });
      article.querySelectorAll('[data-action="result-filter"]').forEach((control) => {
        control.setAttribute("aria-pressed", String(control.dataset.filter === resultFilter));
      });
      article.querySelector("[data-result-count]").textContent = `Showing ${items.filter((item) => !item.hidden).length} of ${items.length} questions.`;
    }

    function render(focus = false) {
      article.dataset.examView = view;
      if (view === "start") article.innerHTML = startScreen();
      else if (view === "question") article.innerHTML = questionScreen();
      else if (view === "review" || view === "confirm") article.innerHTML = reviewScreen(view === "confirm");
      else if (view === "results") article.innerHTML = resultsScreen();
      else if (view === "reset") {
        article.innerHTML = `${bank.heading}<h2 tabindex="-1" data-exam-focus>Replace the saved attempt?</h2>
          <p>This clears only this paper's saved answers/results and starts a fresh attempt. Other papers are unchanged.</p>
          <div class="exam-actions">${button("cancel-reset", "Cancel")}${button("replace", "Replace and start new", 'class="exam-primary"')}</div>`;
      }
      refreshProgress();
      if (view === "results") filterResults();
      if (focus) article.querySelector("[data-exam-focus]")?.focus({ preventScroll: true });
    }

    function startTimer() {
      if (timer !== null) return;
      timer = window.setInterval(() => {
        const clock = article.querySelector("[data-elapsed]");
        if (clock) clock.textContent = elapsed();
      }, 1000);
    }

    function goTo(index) {
      attempt.index = index;
      view = "question";
      persist();
      render(true);
      article.querySelector(".exam-position").scrollIntoView({ block: "start" });
    }

    function begin() {
      attempt = {
        schema: 1, bankVersion: bank.version, attemptId: window.crypto.randomUUID(),
        status: "active", startedAt: Date.now(), submittedAt: null, index: 0,
        answers: {}, flagged: [],
      };
      launched = true;
      reviewFilter = "all";
      resultFilter = "all";
      view = "question";
      if (linkedQuestion >= 0) attempt.index = linkedQuestion;
      persist();
      render(true);
      startTimer();
    }

    article.addEventListener("change", (event) => {
      if (view !== "question" || attempt.status !== "active"
        || !event.target.matches('input[name="exam-answer"]')) return;
      const question = bank.questions[attempt.index];
      const selected = [...article.querySelectorAll('input[name="exam-answer"]:checked')].map((input) => input.value);
      if (selected.length > question.required) {
        event.target.checked = false;
        return;
      }
      attempt.answers[question.id] = selected;
      persist();
      refreshProgress();
    });

    article.addEventListener("click", (event) => {
      const control = event.target.closest("button[data-action]");
      if (!control || control.disabled) return;
      const action = control.dataset.action;
      if (action === "new") {
        if (hasSaved || attempt) { view = "reset"; render(true); }
        else begin();
        return;
      }
      if (action === "replace") { begin(); return; }
      if (action === "cancel-reset") {
        view = attempt?.status === "submitted" ? "results" : launched ? "question" : "start";
        render(true);
        return;
      }
      if (["resume", "linked"].includes(action) && attempt?.status === "active") {
        launched = true;
        goTo(action === "linked" && linkedQuestion >= 0 ? linkedQuestion : attempt.index);
        startTimer();
        return;
      }
      if (attempt?.status === "submitted") {
        if (action === "result-filter") {
          resultFilter = control.dataset.filter;
          filterResults();
        } else if (["expand-results", "collapse-results"].includes(action)) {
          article.querySelectorAll(".exam-result").forEach((item) => {
            item.open = action === "expand-results";
          });
        }
        return;
      }
      if (!attempt || attempt.status !== "active") return;
      if (action === "previous") goTo(Math.max(0, attempt.index - 1));
      else if (action === "next") goTo(Math.min(bank.questions.length - 1, attempt.index + 1));
      else if (action === "question") goTo(Number(control.dataset.index));
      else if (action === "return") goTo(attempt.index);
      else if (action === "review-filter" && view === "review") {
        reviewFilter = control.dataset.filter;
        render();
        article.querySelector(`[data-action="review-filter"][data-filter="${reviewFilter}"]`).focus({ preventScroll: true });
      }
      else if (action === "flag") {
        const id = bank.questions[attempt.index].id;
        attempt.flagged = attempt.flagged.includes(id)
          ? attempt.flagged.filter((flagged) => flagged !== id) : [...attempt.flagged, id];
        persist();
        refreshProgress();
      } else if (action === "clear") {
        delete attempt.answers[bank.questions[attempt.index].id];
        persist();
        render(true);
      } else if (action === "review" || action === "confirm") {
        view = action;
        render(true);
        article.querySelector("[data-exam-focus]").scrollIntoView({ block: "start" });
      } else if (action === "submit" && view === "confirm") {
        attempt.status = "submitted";
        attempt.submittedAt = Math.max(Date.now(), attempt.startedAt);
        persist();
        window.clearInterval(timer);
        timer = null;
        view = "results";
        render(true);
        article.querySelector("[data-exam-focus]").scrollIntoView({ block: "start" });
      }
    });

    window.addEventListener("hashchange", () => {
      if (!launched || attempt?.status !== "active") return;
      const index = bank.questions.findIndex((question) => `#${question.anchor}` === window.location.hash);
      if (index >= 0) goTo(index);
    });
    window.addEventListener("beforeunload", (event) => {
      if (launched && attempt?.status === "active" && !storageAvailable) {
        event.preventDefault();
        event.returnValue = "";
      }
    });
    article.classList.add("exam-app");
    render();
  }

  const article = document.querySelector("article[data-exam-id]");
  if (article) {
    try {
      initialize(article);
    } catch (error) {
      if (!(error instanceof QuestionBankError)) throw error;
      const message = document.createElement("p");
      message.className = "exam-warning";
      message.setAttribute("role", "alert");
      message.textContent = `Interactive exam could not start: ${error.message} Reload after fixing the page or return to Exam Center. No answer key is exposed in this fallback.`;
      article.before(message);
      console.error("AI-200 practice exam initialization failed", error);
    }
  }
}());
