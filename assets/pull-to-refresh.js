(() => {
  if (document.documentElement.dataset.guideRedirecting) return;
  const reload = () => location.reload();
  for (const refresh of document.querySelectorAll("[data-lab-refresh]")) {
    refresh.hidden = false;
    refresh.addEventListener("click", reload);
  }

  // Leave native pull-to-refresh alone when the browser cannot suppress it.
  if (!navigator.maxTouchPoints || !matchMedia("(pointer: coarse)").matches
    || !CSS.supports("overscroll-behavior-y", "none")) return;

  const main = document.getElementById("main-content");
  document.documentElement.classList.add("custom-pull-refresh");
  const status = document.createElement("div");
  status.className = "pull-refresh-status";
  status.setAttribute("aria-hidden", "true");
  status.hidden = true;
  document.body.append(status);

  const threshold = 84;
  const blocked = () => scrollY > 1 || document.querySelector("dialog[open], .site-header[data-menu-open], .reading-dock[data-open]")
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
    status.style.setProperty("--pull-offset", `${Math.min(dy / 2, 48) - 20}px`);
    status.dataset.phase = armed ? "ready" : "pulling";
    status.textContent = armed ? "Release to refresh" : "Pull down to refresh";
    status.hidden = false;
  }
  document.addEventListener("touchstart", (event) => {
    cancel();
    const target = event.target;
    if (event.touches.length !== 1 || blocked() || !main.contains(target)
      || target.closest("a, button, summary, input, label, select, textarea, [contenteditable], [role=button], pre, .code-block, .table-wrap, .diagram-scroll")) return;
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
    if (shouldReload) {
      status.dataset.phase = "refreshing";
      status.textContent = "Refreshing…";
      status.hidden = false;
      reload();
    }
  }, { passive: true });
  document.addEventListener("touchcancel", cancel, { passive: true });
  document.addEventListener("contextmenu", cancel);
})();
