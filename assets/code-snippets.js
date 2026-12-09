(function () {
  "use strict";

  for (const group of document.querySelectorAll("[data-shell-tabs]")) {
    const tabs = [...group.querySelectorAll("[data-shell-tab]")];
    const panels = [...group.querySelectorAll("[data-shell-panel]")];
    const toolbar = group.querySelector(".shell-toolbar");
    const status = toolbar.querySelector(".code-copy-status");
    group.querySelector(".shell-tablist").setAttribute("role", "tablist");
    tabs.forEach((tab, index) => {
      tab.setAttribute("role", "tab");
      panels[index].setAttribute("role", "tabpanel");
      panels[index].setAttribute("aria-labelledby", tab.id);
    });
    function select(index, focus) {
      tabs.forEach((tab, position) => {
        tab.setAttribute("aria-selected", String(position === index));
        tab.tabIndex = position === index ? 0 : -1;
        panels[position].hidden = position !== index;
      });
      toolbar.querySelector("[data-copy-code]").setAttribute("aria-label", `Copy ${tabs[index].textContent} code`);
      status.textContent = "";
      delete status.dataset.state;
      if (focus) tabs[index].focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(index, true));
      tab.addEventListener("keydown", (event) => {
        const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
          : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
            : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
        if (next === null) return;
        event.preventDefault();
        select(next, true);
      });
    });
    select(0, false);
    group.dataset.shellReady = "";
    toolbar.hidden = false;
  }

  function manualCopy(block, status) {
    const code = block.querySelector("pre code");
    block.querySelector(".code-scroll").focus({ preventScroll: true });
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    status.dataset.state = "manual";
    status.textContent = "Automatic copying is unavailable. Code selected: press Ctrl+C (Windows/Linux) or Command+C (Mac).";
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-copy-code]");
    if (!button || button.disabled) return;
    const group = button.closest("[data-shell-tabs]");
    const block = group ? group.querySelector(".shell-panel:not([hidden]) .code-block") : button.closest(".code-block");
    const status = (group || block).querySelector(".code-copy-status");
    const isCurrent = () => !group || !block.closest(".shell-panel").hidden;
    button.disabled = true;
    status.textContent = "";
    delete status.dataset.state;
    try {
      if (typeof navigator.clipboard?.writeText !== "function") {
        manualCopy(block, status);
        return;
      }
      await navigator.clipboard.writeText(block.querySelector("pre code").textContent);
      if (isCurrent()) {
        status.dataset.state = "success";
        status.textContent = "Copied";
      }
    } catch (error) {
      if (isCurrent()) manualCopy(block, status);
      if (!(error instanceof DOMException)
        || !["NotAllowedError", "SecurityError"].includes(error.name)) {
        console.error("Copying the code snippet failed", error);
        throw error;
      }
    } finally {
      button.disabled = false;
    }
  });
  document.documentElement.classList.add("code-tools-ready");
}());
