(() => {
  const sidebar = document.querySelector(".sidebar");
  const toggle = document.querySelector("[data-sidebar-toggle]");

  if (sidebar && toggle) {
    const backdrop = document.querySelector("[data-sidebar-backdrop]");
    const mobile = window.matchMedia("(max-width: 768px)");
    const swipeThreshold = 64;
    let touchStart = null;

    function setMenuOpen(open) {
      sidebar.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }

    function closeAndFocusToggle() {
      setMenuOpen(false);
      toggle.focus();
    }

    toggle.addEventListener("click", () => {
      const open = !sidebar.classList.contains("is-open");
      setMenuOpen(open);
      if (open) sidebar.querySelector('[aria-current="page"]')?.focus();
    });

    backdrop?.addEventListener("click", closeAndFocusToggle);
    sidebar.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) setMenuOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
        closeAndFocusToggle();
      }
    });
    mobile.addEventListener("change", () => setMenuOpen(false));

    document.addEventListener("touchstart", (event) => {
      if (!mobile.matches || event.touches.length !== 1) {
        touchStart = null;
        return;
      }

      const touch = event.touches[0];
      touchStart = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });

    document.addEventListener("touchend", (event) => {
      if (!touchStart || event.changedTouches.length !== 1) return;

      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = Math.abs(touch.clientY - touchStart.y);
      const horizontalSwipe = Math.abs(deltaX) >= swipeThreshold &&
        Math.abs(deltaX) > deltaY * 1.35;

      if (horizontalSwipe && deltaX > 0 && !sidebar.classList.contains("is-open")) {
        setMenuOpen(true);
      } else if (horizontalSwipe && deltaX < 0 && sidebar.classList.contains("is-open")) {
        closeAndFocusToggle();
      }

      touchStart = null;
    }, { passive: true });
  }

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

  const taskMenus = [...document.querySelectorAll("[data-task-menu]")];
  const closeTaskMenus = () => {
    taskMenus.forEach((menu) => {
      menu.hidden = true;
      menu.style.removeProperty("top");
      menu.style.removeProperty("left");
      menu.previousElementSibling?.setAttribute("aria-expanded", "false");
    });
  };

  document.querySelectorAll("[data-task-menu-toggle]").forEach((toggle) => {
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const menu = toggle.nextElementSibling;
      const isOpen = !menu.hidden;
      closeTaskMenus();
      if (isOpen) return;

      menu.hidden = false;
      const buttonRect = toggle.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const gap = 8;
      const top = buttonRect.top - menuRect.height - gap;
      const left = Math.min(
        buttonRect.right - menuRect.width,
        window.innerWidth - menuRect.width - gap
      );

      menu.style.top = `${Math.max(gap, top)}px`;
      menu.style.left = `${Math.max(gap, left)}px`;
      toggle.setAttribute("aria-expanded", "true");
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-task-menu]") && !event.target.closest("[data-task-menu-toggle]")) {
      closeTaskMenus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeTaskMenus();
  });

  window.addEventListener("scroll", closeTaskMenus, { passive: true });

  const AUTH_KEY = "marshrut_auth";

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  try {
    const auth = JSON.parse(localStorage.getItem(AUTH_KEY));
    const shell = document.querySelector(".customer-dashboard");
    if (auth?.role === "customer" && shell) {
      const footer = shell.querySelector(".sidebar-footer");
      if (footer) {
        const who = auth.displayName || auth.email || "Заказчик";
        footer.innerHTML = `
          <p class="auth-session-chip">
            <span class="auth-session-role auth-session-role--customer">Заказчик</span>
            <span class="auth-session-who">${escapeHtml(who)}</span>
          </p>
          <a class="auth-session-switch" href="../login.html?role=customer">Сменить роль</a>
          <span class="demo-label">Демо-режим</span>`;
      }
      const company = shell.querySelector(".customer-company");
      if (company && auth.displayName) company.textContent = auth.displayName;
    }
  } catch {
    /* ignore */
  }
})();
