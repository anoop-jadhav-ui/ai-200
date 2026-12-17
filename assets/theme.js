(function () {
  "use strict";

  const KEY = "ai200.theme.v1";
  const PALETTE_KEY = "ai200.palette.v1";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  let preference = null;
  let palette = "warm";
  let storageIssue = "";
  let paletteIssue = "";
  let button;
  let paletteSelect;
  let notice;

  function readPreference() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null && saved !== "light" && saved !== "dark") {
        throw new Error("The saved theme is not light or dark.");
      }
      preference = saved;
      storageIssue = "";
    } catch (error) {
      console.error("Theme preference could not be loaded", error);
      storageIssue = "Your theme preference could not be loaded. Switch modes to try saving again.";
    }
  }

  function readPalette() {
    try {
      const saved = localStorage.getItem(PALETTE_KEY);
      if (saved !== null && saved !== "warm" && saved !== "slate") {
        throw new Error("The saved color palette is not Warm or Slate.");
      }
      palette = saved ?? "warm";
      paletteIssue = "";
    } catch (error) {
      console.error("Color palette could not be loaded", error);
      paletteIssue = "Your color palette could not be loaded. Choose a palette to try saving again.";
    }
  }

  function currentTheme() {
    return preference || (system.matches ? "dark" : "light");
  }

  function render() {
    const theme = currentTheme();
    if (palette === "slate") root.dataset.palette = palette;
    else delete root.dataset.palette;
    if (preference || palette === "slate") root.dataset.theme = theme;
    else delete root.dataset.theme;
    if (button) {
      const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
      button.dataset.mode = theme;
      button.setAttribute("aria-label", label);
      button.title = label;
      button.hidden = false;
    }
    if (paletteSelect) paletteSelect.value = palette;
    if (notice) {
      notice.textContent = [storageIssue, paletteIssue].filter(Boolean).join(" ");
      notice.hidden = !storageIssue && !paletteIssue;
    }
  }

  // Restore both choices before the stylesheet loads to avoid a palette flash.
  readPreference();
  readPalette();
  render();

  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector(".theme-toggle");
    paletteSelect = document.querySelector("[data-study-palette]");
    notice = document.getElementById("theme-storage-issue");
    button.addEventListener("click", () => {
      preference = currentTheme() === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(KEY, preference);
        storageIssue = "";
      } catch (error) {
        console.error("Theme preference could not be saved", error);
        storageIssue = "Theme changed for this page only. Browser storage is unavailable, so your choice could not be saved.";
      }
      render();
    });
    paletteSelect.addEventListener("change", () => {
      palette = paletteSelect.value;
      try {
        localStorage.setItem(PALETTE_KEY, palette);
        paletteIssue = "";
      } catch (error) {
        console.error("Color palette could not be saved", error);
        paletteIssue = "Color palette changed for this page only. Browser storage is unavailable, so your choice could not be saved.";
      }
      render();
    });
    paletteSelect.closest("label").hidden = false;
    render();
  }, { once: true });

  system.addEventListener("change", () => {
    if (!preference) render();
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== KEY && event.key !== PALETTE_KEY && event.key !== null) return;
    if (event.key === KEY || event.key === null) readPreference();
    if (event.key === PALETTE_KEY || event.key === null) readPalette();
    render();
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    readPreference();
    readPalette();
    render();
  });
}());
