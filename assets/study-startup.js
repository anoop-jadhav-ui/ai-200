(() => {
  const worker = new URL("../study-worker.js", document.currentScript.src);
  const loading = document.querySelector("[data-app-loading]");
  const standalone = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  let timeout;
  const hide = () => {
    loading.hidden = true;
    clearTimeout(timeout);
  };
  const show = () => {
    loading.hidden = false;
    clearTimeout(timeout);
    timeout = setTimeout(hide, 16000);
  };
  if (standalone) {
    const navigation = performance.getEntriesByType("navigation")[0];
    if (document.readyState !== "complete" && !navigation?.domContentLoadedEventStart) {
      show();
      document.addEventListener("DOMContentLoaded", hide, { once: true });
    }
    window.addEventListener("pageshow", hide);
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href]");
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const destination = new URL(link.href);
      const scope = new URL("./", worker);
      if (destination.origin !== scope.origin || !destination.pathname.startsWith(scope.pathname)
        || !/^(?:[^/]+\.html)?$/.test(destination.pathname.slice(scope.pathname.length))
        || (destination.pathname === location.pathname && destination.search === location.search && destination.hash)) return;
      show();
    });
  }
  if (isSecureContext && /^https?:$/.test(location.protocol) && "serviceWorker" in navigator) {
    const registration = navigator.serviceWorker.register(worker);
    registration.catch((error) => console.warn("Study app launch recovery is unavailable.", error));
    const setupOfflineControls = () => bindOfflineControls(registration);
    document.addEventListener("DOMContentLoaded", setupOfflineControls, { once: true });
    if (document.readyState === "complete" || performance.getEntriesByType("navigation")[0]?.domContentLoadedEventStart) {
      document.removeEventListener("DOMContentLoaded", setupOfflineControls);
      setupOfflineControls();
    }
  }

  function bindOfflineControls(registration) {
    const controls = document.querySelector("[data-offline-study]");
    if (!controls) return;
    const status = controls.querySelector("[data-offline-status]");
    const download = controls.querySelector("[data-offline-download]");
    const remove = controls.querySelector("[data-offline-remove]");
    const progress = controls.querySelector("[data-offline-progress]");
    const meter = progress?.querySelector("progress");
    const percent = progress?.querySelector("[data-offline-percent]");
    const serviceWorkers = navigator.serviceWorker;
    const menu = document.querySelector(".site-menu-toggle");
    let busy = false;
    let updateCheck;

    function latestWorker() {
      if (!updateCheck) {
        updateCheck = registration.then(async (registered) => {
          await registered.update();
          const next = registered.installing || registered.waiting || registered.active;
          if (!next) throw new Error("Study worker is not available.");
          await new Promise((resolve, reject) => {
            const finish = (error) => {
              clearTimeout(timer);
              next.removeEventListener("statechange", check);
              if (error) reject(error);
              else resolve();
            };
            const check = () => {
              if (next.state === "activated") finish();
              if (next.state === "redundant") finish(new Error("Study worker update could not be activated."));
            };
            const timer = setTimeout(() => finish(new Error("Study worker update did not finish.")), 15000);
            next.addEventListener("statechange", check);
            check();
          });
          return next;
        }).finally(() => { updateCheck = undefined; });
      }
      return updateCheck;
    }

    function askWorker(activeWorker, action, onProgress) {
      if (!activeWorker) return Promise.reject(new Error("Study worker is not active."));
      return new Promise((resolve, reject) => {
        const channel = new MessageChannel();
        const finish = () => { clearTimeout(timeout); channel.port1.close(); };
        const timeout = setTimeout(() => { finish(); reject(new Error("Study worker did not respond.")); },
          action === "status" ? 3000 : 125000);
        channel.port1.onmessage = ({ data }) => {
          if (data.progress) {
            onProgress?.(data.progress);
            return;
          }
          finish();
          if (data.error) reject(new Error("Could not change the offline download."));
          else resolve(data);
        };
        try {
          activeWorker.postMessage({ offlineStudy: action, reportProgress: Boolean(onProgress) }, [channel.port2]);
        } catch (error) {
          finish();
          reject(error);
        }
      });
    }

    function render({ state, bytes }) {
      controls.hidden = false;
      status.textContent = state === "ready" ? "Guide, Labs, and Exam Center are ready offline."
        : state === "update" ? "An older download is ready offline. Update it for the latest study content."
        : `Save the Guide, Labs, and Exam Center for offline use (${Math.ceil(bytes / 1000000)} MB on this device).`;
      download.textContent = state === "update" ? "Update download" : "Download for offline";
      download.hidden = state === "ready";
      remove.hidden = state === "empty";
    }

    async function refresh() {
      const active = serviceWorkers.controller;
      if (busy || !active) return;
      try {
        const result = await askWorker(active, "status");
        if (!busy && active === serviceWorkers.controller) render(result);
      } catch {
        if (!busy && active === serviceWorkers.controller && !controls.hidden) {
          status.textContent = "Could not check the offline download.";
        }
      }
    }

    async function checkForUpdate() {
      if (busy || navigator.onLine === false) return;
      try {
        await latestWorker();
        await refresh();
      } catch (error) {
        console.debug("Could not check for a newer offline download.", error);
      }
    }

    async function change(action, button) {
      if (busy) return;
      busy = download.disabled = remove.disabled = true;
      status.textContent = action === "download" ? "Downloading study content\u2026 Keep this app open."
        : "Removing the offline download\u2026";
      const showProgress = action === "download" && meter && percent;
      if (showProgress) {
        meter.removeAttribute("value");
        percent.textContent = "";
        progress.hidden = false;
      }
      try {
        const active = action === "download" ? await latestWorker() : serviceWorkers.controller;
        render(await askWorker(active, action, showProgress ? ({ completed, total }) => {
          if (!Number.isInteger(completed) || !Number.isInteger(total) || completed < 0 || completed > total || total < 1) return;
          meter.value = Math.floor(100 * completed / total);
          percent.textContent = `${meter.value}%`;
          if (completed === total) status.textContent = "Files downloaded. Finishing offline setup\u2026";
        } : undefined));
      } catch (error) {
        console.warn("Offline study action failed.", error);
        status.textContent = action === "download"
          ? "Download didn\u2019t finish. Try again after checking your connection and storage. There\u2019s no need to remove your previous download."
          : "Could not remove the offline download. Try again.";
      } finally {
        if (showProgress) progress.hidden = true;
        busy = download.disabled = remove.disabled = false;
        if (button.hidden && document.activeElement === document.body) (download.hidden ? remove : download).focus();
      }
    }

    download.addEventListener("click", () => void change("download", download));
    remove.addEventListener("click", () => void change("remove", remove));
    serviceWorkers.addEventListener("controllerchange", refresh);
    menu?.addEventListener("click", () => {
      if (menu.getAttribute("aria-expanded") === "true") void checkForUpdate();
    });
    window.addEventListener("pageshow", (event) => { if (event.persisted) void refresh(); });
    void refresh();
  }
})();
