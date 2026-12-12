(() => {
  const header = document.querySelector(".marketing-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const token = localStorage.getItem("sparta_access_token");
    const authKey = "marshrut_auth";
    const existingActions = header.querySelector(".marketing-actions");
    const existingButton = header.querySelector(".marketing-header-inner > .btn");
    const actions = existingActions || document.createElement("div");
    if (!existingActions) {
      actions.className = "marketing-actions";
      if (existingButton) existingButton.replaceWith(actions);
      else header.querySelector(".marketing-header-inner")?.append(actions);
    }

    const showGuest = () => {
      actions.innerHTML = '<a class="btn btn-primary" href="login.html">Войти</a>';
    };

    const showAccount = (user) => {
      const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
      const label = escapeHTML(user.full_name || user.email);
      const email = escapeHTML(user.email);
      const initials = label.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
      actions.innerHTML = `
        <div class="account-menu" data-account-menu>
          <button class="account-trigger" type="button" aria-expanded="false" aria-haspopup="menu">
            <span class="account-avatar" aria-hidden="true">${initials || "А"}</span>
            <span class="account-label">${label}</span>
            <span class="account-chevron" aria-hidden="true">⌄</span>
          </button>
          <div class="account-dropdown" role="menu" hidden>
            <div class="account-dropdown-user"><strong>${label}</strong><span>${email}</span></div>
            <a href="${user.role === "executor" ? "app/executors.html" : "app/overview.html"}" role="menuitem">Открыть кабинет</a>
            <button type="button" role="menuitem" data-account-action="switch">Сменить аккаунт</button>
            <button type="button" role="menuitem" data-account-action="logout">Выйти из аккаунта</button>
          </div>
        </div>`;

      const menu = actions.querySelector("[data-account-menu]");
      const trigger = menu.querySelector(".account-trigger");
      const dropdown = menu.querySelector(".account-dropdown");
      const close = () => { dropdown.hidden = true; trigger.setAttribute("aria-expanded", "false"); };
      trigger.addEventListener("click", () => {
        dropdown.hidden = !dropdown.hidden;
        trigger.setAttribute("aria-expanded", String(!dropdown.hidden));
      });
      document.addEventListener("click", (event) => { if (!menu.contains(event.target)) close(); });
      menu.querySelector('[data-account-action="logout"]').addEventListener("click", () => {
        localStorage.removeItem("sparta_access_token");
        localStorage.removeItem(authKey);
        window.location.reload();
      });
      menu.querySelector('[data-account-action="switch"]').addEventListener("click", () => {
        localStorage.removeItem("sparta_access_token");
        localStorage.removeItem(authKey);
        window.location.href = "login.html";
      });
    };

    if (token) {
      fetch(`${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((response) => { if (!response.ok) throw new Error("expired"); return response.json(); })
        .then(showAccount)
        .catch(() => {
          localStorage.removeItem("sparta_access_token");
          localStorage.removeItem(authKey);
          showGuest();
        });
    } else {
      showGuest();
    }
  }

  const nav = document.querySelector("[data-scroll-nav]");
  if (!nav) return;

  const links = [...nav.querySelectorAll("a[data-nav-section]")];
  const sections = links
    .map((link) => {
      const id = link.dataset.navSection;
      const el = document.getElementById(id);
      return el ? { id, el, link } : null;
    })
    .filter(Boolean);

  if (!sections.length) return;

  function setActive(id) {
    links.forEach((link) => {
      const active = link.dataset.navSection === id;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) {
        setActive(visible[0].target.id);
      }
    },
    {
      root: null,
      rootMargin: `-${Math.round(window.innerHeight * 0.35)}px 0px -45% 0px`,
      threshold: [0, 0.15, 0.35, 0.55],
    }
  );

  sections.forEach(({ el }) => observer.observe(el));

  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href")?.slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
      setActive(id);
    });
  });

  const initial = window.location.hash.slice(1);
  if (initial && document.getElementById(initial)) {
    setActive(initial);
  }
})();
