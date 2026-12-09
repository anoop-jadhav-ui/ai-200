(function () {
  "use strict";

  function manualCopy(block) {
    const code = block.querySelector("pre code");
    const status = block.querySelector(".code-copy-status");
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
    const block = button.closest(".code-block");
    const status = block.querySelector(".code-copy-status");
    button.disabled = true;
    status.textContent = "";
    delete status.dataset.state;
    try {
      if (typeof navigator.clipboard?.writeText !== "function") {
        manualCopy(block);
        return;
      }
      await navigator.clipboard.writeText(block.querySelector("pre code").textContent);
      status.dataset.state = "success";
      status.textContent = "Copied";
    } catch (error) {
      manualCopy(block);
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
