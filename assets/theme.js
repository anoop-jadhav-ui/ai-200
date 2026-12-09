(function () {
  "use strict";

  const KEY = "ai200.theme.v1";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  let preference = null;
  let storageIssue = "";
  let button;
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

  function currentTheme() {
    return preference || (system.matches ? "dark" : "light");
  }

  function render() {
    if (preference) root.dataset.theme = preference;
    else delete root.dataset.theme;
    if (button) {
      const theme = currentTheme();
      const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
      button.dataset.mode = theme;
      button.setAttribute("aria-label", label);
      button.title = label;
      button.hidden = false;
    }
    if (notice) {
      notice.textContent = storageIssue;
      notice.hidden = !storageIssue;
    }
  }

  // Restore before the stylesheet loads to avoid flashing the other theme.
  readPreference();
  render();

  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector(".theme-toggle");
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
    render();
  }, { once: true });

  system.addEventListener("change", () => {
    if (!preference) render();
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== KEY && event.key !== null) return;
    readPreference();
    render();
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    readPreference();
    render();
  });
}());
