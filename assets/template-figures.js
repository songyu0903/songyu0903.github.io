const dialog = document.querySelector("#paper-figure-dialog");

if (dialog && typeof dialog.showModal === "function") {
  const title = dialog.querySelector("#paper-figure-title");
  const description = dialog.querySelector("#paper-figure-description");
  const view = dialog.querySelector("[data-paper-figure-view]");
  const close = dialog.querySelector("[data-paper-zoom-close]");
  let opener = null;

  for (const button of document.querySelectorAll("[data-paper-zoom]")) {
    const figure = button.querySelector(".paper-figure");
    if (!figure) continue;
    button.addEventListener("click", () => {
      if (dialog.open) return;
      opener = button;
      title.textContent = button.dataset.figureTitle;
      description.textContent = button.dataset.figureDescription;
      view.replaceChildren(figure.cloneNode(true));
      dialog.showModal();
    });
    button.disabled = false;
  }

  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    opener?.focus({ preventScroll: true });
    opener = null;
  });
}
