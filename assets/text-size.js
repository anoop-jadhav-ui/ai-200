(function () {
  "use strict";

  const KEY = "ai200.text-size.v1";
  const sizes = [87.5, 100, 112.5, 125, 137.5, 150, 162.5, 175, 187.5, 200];
  const root = document.documentElement;
  let size = 100;
  let issue = "";
  let controls;

  function read() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null && !sizes.some((value) => String(value) === saved)) {
        throw new Error("The saved text size is not a supported percentage.");
      }
      size = saved === null ? 100 : Number(saved);
      issue = "";
    } catch (error) {
      console.error("Text size could not be loaded", error);
      issue = "Saved text size could not be loaded. Adjust the controls to try saving again.";
    }
  }

  function render() {
    root.classList.toggle("text-size-adjusted", size !== 100);
    root.classList.toggle("text-size-enlarged", size > 100);
    if (size === 100) root.style.removeProperty("--text-size-scale");
    else root.style.setProperty("--text-size-scale", String(size / 100));
    if (!controls) return;
    controls.querySelector("[data-text-size-value]").value = `${size}%`;
    controls.querySelector("[data-text-smaller]").disabled = size === sizes[0];
    controls.querySelector("[data-text-larger]").disabled = size === sizes[sizes.length - 1];
    controls.querySelector("[data-text-reset]").disabled = size === 100 && !issue;
    const notice = controls.querySelector("[data-text-size-issue]");
    notice.textContent = issue;
    notice.hidden = !issue;
  }

  function change(next) {
    size = next;
    try {
      localStorage.setItem(KEY, String(size));
      issue = "";
    } catch (error) {
      console.error("Text size could not be saved", error);
      issue = "Text size changed for this page only. Browser storage is unavailable, so your choice could not be saved.";
    }
    render();
  }

  // Restore before layout; CSS scales the responsive base and respects browser defaults.
  read();
  render();
  document.addEventListener("DOMContentLoaded", () => {
    controls = document.querySelector("[data-text-size-controls]");
    controls.querySelector("[data-text-smaller]").addEventListener("click", () => {
      change(sizes[Math.max(0, sizes.indexOf(size) - 1)]);
    });
    controls.querySelector("[data-text-larger]").addEventListener("click", () => {
      change(sizes[Math.min(sizes.length - 1, sizes.indexOf(size) + 1)]);
    });
    controls.querySelector("[data-text-reset]").addEventListener("click", () => change(100));
    render();
  }, { once: true });

  window.addEventListener("storage", (event) => {
    if (event.key !== KEY && event.key !== null) return;
    read();
    render();
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    read();
    render();
  });
}());
