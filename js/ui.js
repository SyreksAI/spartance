(() => {
  const sidebar = document.querySelector(".sidebar");
  const toggle = document.querySelector("[data-sidebar-toggle]");

  toggle?.addEventListener("click", () => {
    sidebar?.classList.toggle("is-open");
  });

  document.querySelectorAll("[data-tabs]").forEach((root) => {
    const tabs = root.querySelectorAll('[role="tab"]');
    const panels = root.querySelectorAll('[role="tabpanel"]');

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const id = tab.getAttribute("aria-controls");
        tabs.forEach((t) => t.setAttribute("aria-selected", "false"));
        tab.setAttribute("aria-selected", "true");
        panels.forEach((p) => {
          p.hidden = p.id !== id;
        });
      });
    });
  });

  document.querySelectorAll("[data-stepper]").forEach((root) => {
    const steps = root.querySelectorAll("[data-step]");
    const panels = root.querySelectorAll("[data-step-panel]");
    let current = Math.max(
      0,
      [...steps].findIndex((s) => s.classList.contains("active"))
    );

    const render = () => {
      steps.forEach((s, i) => {
        s.classList.remove("active", "done");
        if (i < current) s.classList.add("done");
        if (i === current) s.classList.add("active");
      });
      panels.forEach((p, i) => {
        p.hidden = i !== current;
      });
      const progress = root.querySelector("[data-step-progress]");
      if (progress && steps.length) {
        progress.style.width = `${((current + 1) / steps.length) * 100}%`;
      }
    };

    root.addEventListener("click", (e) => {
      const next = e.target.closest("[data-step-next]");
      const prev = e.target.closest("[data-step-prev]");
      if (next && current < steps.length - 1) {
        current += 1;
        render();
      }
      if (prev && current > 0) {
        current -= 1;
        render();
      }
    });

    render();
  });

  document.querySelectorAll("[data-view-toggle]").forEach((root) => {
    const table = document.querySelector(root.dataset.table);
    const cards = document.querySelector(root.dataset.cards);
    root.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        root.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        if (table) table.hidden = view !== "table";
        if (cards) cards.hidden = view !== "cards";
      });
    });
  });
})();