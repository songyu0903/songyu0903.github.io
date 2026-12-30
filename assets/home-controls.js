const root = document.documentElement;
const themeKey = "opt-home-theme";

function setupTheme(button) {
  if (!button) return;
  const label = button.querySelector("[data-theme-label]");

  function applyTheme(theme) {
    const dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    const action = dark ? button.dataset.lightLabel : button.dataset.darkLabel;
    button.title = action;
    button.setAttribute("aria-label", action);
    if (label) label.textContent = action;
  }

  function refreshTheme() {
    let theme = root.dataset.theme;
    try {
      theme = localStorage.getItem(themeKey);
    } catch {
      // This tab can still switch themes when storage is unavailable.
    }
    applyTheme(theme);
  }

  button.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The current theme still applies for this page.
    }
  });
  addEventListener("storage", event => {
    if (event.key === themeKey || event.key === null) refreshTheme();
  });
  addEventListener("pageshow", event => {
    if (event.persisted) refreshTheme();
  });

  refreshTheme();
  button.hidden = false;
}

function setupReadingProgress(bar) {
  if (!bar) return;
  const scroller = document.scrollingElement ?? root;
  let pending = false;

  function update() {
    pending = false;
    const distance = scroller.scrollHeight - scroller.clientHeight;
    const fraction = distance > 0 ? Math.max(0, Math.min(1, scroller.scrollTop / distance)) : 0;
    bar.style.transform = `scaleX(${fraction})`;
  }

  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }

  addEventListener("scroll", scheduleUpdate, { passive: true });
  addEventListener("resize", scheduleUpdate);
  addEventListener("pageshow", scheduleUpdate);
  new ResizeObserver(scheduleUpdate).observe(document.body);
  update();
}

function setupPointerHalo() {
  const canHover = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  const halo = document.createElement("span");
  halo.className = "pointer-halo";
  halo.setAttribute("aria-hidden", "true");
  document.body.append(halo);

  function hide() {
    halo.classList.remove("is-visible");
  }

  function follow(event) {
    const target = event.target instanceof Element && event.target.closest("a[href], button:not(:disabled), summary");
    if (event.pointerType !== "mouse" || !target || target.closest('[aria-disabled="true"]')) {
      hide();
      return;
    }

    halo.style.left = `${event.clientX}px`;
    halo.style.top = `${event.clientY}px`;
    halo.classList.add("is-visible");
  }

  function refreshPointer() {
    if (canHover.matches) {
      addEventListener("pointermove", follow, { passive: true });
    } else {
      removeEventListener("pointermove", follow);
      hide();
    }
  }

  canHover.addEventListener("change", refreshPointer);
  root.addEventListener("pointerleave", hide);
  document.addEventListener("pointercancel", hide);
  document.addEventListener("visibilitychange", hide);
  addEventListener("scroll", hide, { passive: true });
  addEventListener("blur", hide);
  refreshPointer();
}

function setupEmailCopy(link) {
  if (!link) return;
  const status = document.querySelector("[data-copy-status]");
  const hint = link.dataset.hint;
  let clearFeedback;

  link.addEventListener("click", async event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!navigator.clipboard?.writeText) return;

    const href = link.getAttribute("href");
    const address = href.slice("mailto:".length).split("?")[0];
    if (!address) return;

    event.preventDefault();
    try {
      await navigator.clipboard.writeText(decodeURIComponent(address));
    } catch {
      location.assign(href);
      return;
    }

    const feedback = link.dataset.copied;
    if (!feedback) return;
    link.dataset.hint = feedback;
    link.dataset.copyState = "copied";
    if (status) status.textContent = feedback;

    clearTimeout(clearFeedback);
    clearFeedback = setTimeout(() => {
      if (hint === undefined) delete link.dataset.hint;
      else link.dataset.hint = hint;
      delete link.dataset.copyState;
      if (status) status.textContent = "";
    }, 2000);
  });
}

setupTheme(document.querySelector(".home-theme"));
setupReadingProgress(document.querySelector(".reading-progress"));
setupPointerHalo();
setupEmailCopy(document.querySelector('.profile-link[href^="mailto:"]'));
