const dialog = document.querySelector(".intro-dialog");
const openButtons = document.querySelectorAll("[data-intro-open]");

if (dialog && openButtons.length) {
  const slides = [...dialog.querySelectorAll("[data-intro-slide]")];
  const previous = dialog.querySelector("[data-intro-prev]");
  const next = dialog.querySelector("[data-intro-next]");
  const play = dialog.querySelector("[data-intro-play]");
  const playText = play.querySelector("[data-intro-play-label]") ?? play;
  const status = dialog.querySelector("[data-intro-status]");
  const progress = dialog.querySelector("[data-intro-progress]");
  const close = dialog.querySelector("[data-intro-close]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const slideTime = 8500;
  let activeSlide = 0;
  let openingButton = null;
  let pausedByUser;
  let timer;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    for (const [position, slide] of slides.entries()) {
      slide.hidden = position !== activeSlide;
    }

    const current = activeSlide + 1;
    const format = status.dataset.format || "{current} / {total}";
    status.textContent = format.replaceAll("{current}", current).replaceAll("{total}", slides.length);
    progress.max = slides.length;
    progress.value = current;
  }

  function playing() {
    return !(pausedByUser ?? reduced.matches);
  }

  function updatePlayback() {
    clearTimeout(timer);
    const shouldPlay = playing();
    const action = shouldPlay ? play.dataset.pauseLabel || "暂停" : play.dataset.playLabel || "播放";
    play.dataset.state = shouldPlay ? "playing" : "paused";
    playText.textContent = action;
    play.title = action;
    status.setAttribute("aria-live", shouldPlay ? "off" : "polite");

    if (!shouldPlay || !dialog.open || document.hidden) return;
    timer = setTimeout(() => move(1), slideTime);
  }

  function move(step) {
    showSlide(activeSlide + step);
    updatePlayback();
  }

  for (const button of openButtons) {
    button.hidden = false;
    button.addEventListener("click", () => {
      if (dialog.open) return;
      openingButton = button;
      showSlide(0);
      dialog.showModal();
      updatePlayback();
    });
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  close.addEventListener("click", () => dialog.close());
  play.addEventListener("click", () => {
    pausedByUser = playing();
    updatePlayback();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.target.closest("input, textarea, select, [contenteditable]")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  });

  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    clearTimeout(timer);
    openingButton?.focus({ preventScroll: true });
    openingButton = null;
  });

  reduced.addEventListener("change", () => {
    if (reduced.matches) pausedByUser = undefined;
    updatePlayback();
  });
  document.addEventListener("visibilitychange", updatePlayback);
  updatePlayback();
}
