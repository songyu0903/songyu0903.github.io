const filters = document.querySelector(".home-notes .paper-filters");
if (filters) setupPaperFilters(filters);

function setupPaperFilters(filters) {
  const rows = [...document.querySelectorAll(".home-notes [data-paper-topic]")];
  const buttons = [...filters.querySelectorAll("button[data-paper-filter]")];
  if (!rows.length || !buttons.length) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const counts = new Map([["all", rows.length]]);
  for (const { dataset: { paperTopic } } of rows) {
    counts.set(paperTopic, (counts.get(paperTopic) ?? 0) + 1);
  }

  let selected;
  function select(topic, animate = false) {
    if (topic === selected) return;
    selected = topic;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.paperFilter === selected));
    }
    for (const row of rows) {
      row.hidden = selected !== "all" && row.dataset.paperTopic !== selected;
      if (animate && !motion.matches && !row.hidden) {
        row.animate?.([{ opacity: .48, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], {
          duration: 230,
          easing: "cubic-bezier(.2,.8,.2,1)",
        });
      }
    }
  }

  for (const button of buttons) {
    const topic = button.dataset.paperFilter;
    const count = button.querySelector("[data-filter-count]");
    if (count) count.textContent = String(counts.get(topic) ?? 0);
    button.addEventListener("click", () => select(topic, true));
  }

  select("all");
  filters.hidden = false;
}
