const nav = document.querySelector(".template-page .site-nav");
if (nav) setupGlassNavigation(nav);

function setupGlassNavigation(nav) {
  const links = [...nav.querySelectorAll(":scope > a")];
  if (!links.length) return;
  const sections = links.filter(link => link.getAttribute("href").startsWith("#"))
    .map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter(({ target }) => target);

  const indicator = nav.querySelector(".nav-indicator") ?? document.createElement("span");
  indicator.className = "nav-indicator";
  indicator.setAttribute("aria-hidden", "true");
  nav.prepend(indicator);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const surfaces = [nav, ...document.querySelectorAll(".template-page .home-tools, .paper-filters, .template-page .closing-actions a")];
  let activeLink = links.find(link => link.hasAttribute("aria-current"));
  let hoveredLink;
  let focusedLink;
  let updatePending = false;

  // The pill previews a link without changing the current section announced to readers.
  function moveIndicator() {
    const link = hoveredLink ?? focusedLink ?? activeLink;
    if (!link) {
      nav.style.setProperty("--nav-indicator-width", "0px");
      return;
    }
    nav.style.setProperty("--nav-indicator-x", `${link.offsetLeft}px`);
    nav.style.setProperty("--nav-indicator-y", `${link.offsetTop}px`);
    nav.style.setProperty("--nav-indicator-width", `${link.offsetWidth}px`);
    nav.style.setProperty("--nav-indicator-height", `${link.offsetHeight}px`);
  }

  function select(link) {
    if (link !== activeLink) {
      for (const item of links) {
        if (item === link) item.setAttribute("aria-current", "location");
        else item.removeAttribute("aria-current");
      }
      activeLink = link;
    }
    moveIndicator();
  }

  function updateSection() {
    updatePending = false;
    let current = sections[0]?.link ?? activeLink;
    for (const { link, target } of sections) {
      if (target.getBoundingClientRect().top <= 180) current = link;
    }
    select(current);
  }

  function scheduleUpdate() {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(updateSection);
  }

  function selectHash() {
    const section = sections.find(({ link }) => link.hash === location.hash);
    if (section) select(section.link);
    else updateSection();
  }

  for (const link of links) {
    link.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse") return;
      hoveredLink = link;
      moveIndicator();
    });
    link.addEventListener("pointerleave", () => {
      hoveredLink = undefined;
      moveIndicator();
    });
    link.addEventListener("focus", () => {
      if (!link.matches(":focus-visible")) return;
      focusedLink = link;
      moveIndicator();
    });
    link.addEventListener("blur", () => {
      focusedLink = undefined;
      moveIndicator();
    });
    link.addEventListener("click", () => select(link));
  }

  for (const surface of surfaces) {
    const resetReflection = () => surface.style.setProperty("--glass-alpha", "0");
    surface.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty("--glass-x", `${100 * (event.clientX - bounds.left) / bounds.width}%`);
      surface.style.setProperty("--glass-y", `${100 * (event.clientY - bounds.top) / bounds.height}%`);
      surface.style.setProperty("--glass-alpha", "1");
    });
    surface.addEventListener("pointerleave", resetReflection);
    surface.addEventListener("pointercancel", resetReflection);
    reducedMotion.addEventListener("change", resetReflection);
  }

  addEventListener("scroll", scheduleUpdate, { passive: true });
  addEventListener("resize", scheduleUpdate);
  addEventListener("hashchange", selectHash);
  document.fonts?.ready.then(scheduleUpdate);
  selectHash();
  requestAnimationFrame(() => nav.classList.add("nav-ready"));
}
