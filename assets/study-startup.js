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
    navigator.serviceWorker.register(worker).catch((error) => console.warn("Study app launch recovery is unavailable.", error));
  }
})();
