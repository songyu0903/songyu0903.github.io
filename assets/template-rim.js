/* Adapted with permission from Rongsheng Wang’s academic homepage template.
   https://github.com/w-r-s/w-r-s.github.io/blob/8b42b03e4dddb51bd976880d35f66d693a996988/assets/academic-glass.js */

const page = document.querySelector(".template-page");
if (page) {
  setupRims(page);
  setupPointerOrbit(page);
}

function setupRims(page) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const presses = new WeakMap();
  const rowSelector = '[data-glass-row="paper"], [data-glass-row="list"]';

  function track(row, event) {
    const rect = row.getBoundingClientRect();
    const paper = row.dataset.glassRow === "paper";
    row.style.setProperty("--light", `${event.clientX - rect.left + (paper ? 14 : 0)}px`);
    if (paper) row.style.setProperty("--light-y", `${event.clientY - rect.top - 3}px`);
  }

  page.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    const row = event.target.closest(rowSelector);
    if (row) track(row, event);
  }, { passive: true });

  page.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    const row = event.target.closest(rowSelector);
    if (!row) return;
    track(row, event);
    row.classList.add("is-rim-pressed");
    clearTimeout(presses.get(row));
    presses.set(row, setTimeout(() => row.classList.remove("is-rim-pressed"), 460));
  }, { passive: true });
}

function setupPointerOrbit(page) {
  const enabled = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const ring = document.createElement("div");
  ring.className = "pointer-orbit";
  ring.setAttribute("aria-hidden", "true");
  ring.hidden = true;
  page.append(ring);

  const hide = () => { ring.hidden = true; };
  const position = event => `${event.clientX}px ${event.clientY}px`;
  page.addEventListener("pointermove", event => {
    if (!enabled.matches || event.pointerType !== "mouse" || event.buttons) return hide();
    const interactive = event.target.closest('a[href], button:enabled, summary, [role="button"]');
    if (!interactive && event.target.closest('p, blockquote, input, textarea, [contenteditable="true"], .publication-authors, .paper-authors')) return hide();
    ring.style.translate = position(event);
    ring.classList.toggle("over-link", Boolean(interactive));
    ring.hidden = false;
  }, { passive: true });

  page.addEventListener("pointerdown", event => {
    if (!enabled.matches || event.pointerType !== "mouse" || event.button !== 0) return;
    const wave = document.createElement("div");
    wave.className = "pointer-wave";
    wave.setAttribute("aria-hidden", "true");
    wave.style.translate = position(event);
    page.append(wave);
    setTimeout(() => wave.remove(), 500);
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", hide);
  document.addEventListener("pointercancel", hide);
  window.addEventListener("blur", hide);
  window.addEventListener("scroll", hide, { passive: true });
  enabled.addEventListener("change", () => {
    hide();
    page.querySelectorAll(".pointer-wave").forEach(wave => wave.remove());
  });
}
