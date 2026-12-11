(() => {
  const header = document.querySelector(".marketing-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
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