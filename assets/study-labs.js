(() => {
  if (document.documentElement.dataset.guideRedirecting) return;
  const refresh = document.querySelector("[data-lab-refresh]");
  const reload = () => location.reload();
  if (refresh) {
    refresh.hidden = false;
    refresh.addEventListener("click", reload);
  }

  // Leave native pull-to-refresh alone when the browser cannot suppress it.
  if (!navigator.maxTouchPoints || !CSS.supports("overscroll-behavior-y", "none")) return;
  document.documentElement.classList.add("labs-custom-refresh");

  const article = document.querySelector(".study-article");
  const status = document.createElement("div");
  status.className = "lab-pull-status";
  status.setAttribute("aria-hidden", "true");
  status.hidden = true;
  article.append(status);

  const threshold = 84;
  const blocked = () => scrollY > 1 || document.querySelector("dialog[open], .site-header[data-menu-open]")
    || (window.visualViewport?.scale ?? 1) !== 1 || getSelection()?.isCollapsed === false;
  let start;
  let armed = false;
  function cancel() {
    start = undefined;
    armed = false;
    status.hidden = true;
    document.removeEventListener("touchmove", move);
  }
  function move(event) {
    if (!start || event.touches.length !== 1 || blocked() || !event.cancelable) {
      cancel();
      return;
    }
    const touch = event.touches[0];
    const dx = Math.abs(touch.clientX - start.x);
    const dy = touch.clientY - start.y;
    if ((dx > 12 && dx * 1.5 >= dy) || dy < -6) {
      cancel();
      return;
    }
    if (dy > 0 && dy > dx * 1.5) event.preventDefault();
    if (dy < 12 || dy <= dx * 1.5) {
      armed = false;
      status.hidden = true;
      return;
    }
    armed = dy >= threshold;
    status.textContent = armed ? "Release to refresh" : "Pull down to refresh";
    status.hidden = false;
  }
  document.addEventListener("touchstart", (event) => {
    cancel();
    if (event.touches.length !== 1 || blocked() || !article.contains(event.target)
      || event.target.closest("a, button, summary, input, select, textarea, [contenteditable], .code-block, .table-wrap, .diagram-scroll")) return;
    const touch = event.touches[0];
    if (touch.clientX < 24 || touch.clientX > document.documentElement.clientWidth - 24) return;
    start = { x: touch.clientX, y: touch.clientY };
    document.addEventListener("touchmove", move, { passive: false });
  }, { passive: true });
  document.addEventListener("touchend", (event) => {
    const touch = event.changedTouches[0];
    const shouldReload = armed && touch && !event.touches.length && !blocked()
      && touch.clientY - start.y >= threshold
      && Math.abs(touch.clientX - start.x) * 1.5 < touch.clientY - start.y;
    cancel();
    if (shouldReload) reload();
  }, { passive: true });
  document.addEventListener("touchcancel", cancel, { passive: true });
})();
