import { useEffect, useState } from "react";

const sections = [
  ["glavnaya", "Главная"],
  ["vozmozhnosti", "Возможности"],
  ["katalog", "Каталог решений"],
  ["kak-rabotaet", "Как работает"],
  ["bezopasnost", "Безопасность"],
];

export function MarketingHeader({ children }) {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return <header className={scrolled ? "marketing-header is-scrolled" : "marketing-header"}>{children}</header>;
}

export function LandingNavigation() {
  const hash = () => window.location.hash.slice(1);
  const [active, setActive] = useState(() => hash() || "glavnaya");

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) setActive(current.target.id);
    }, {
      rootMargin: `-${Math.round(window.innerHeight * 0.35)}px 0px -45% 0px`,
      threshold: [0, 0.15, 0.35, 0.55],
    });
    for (const [id] of sections) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    if (hash()) document.getElementById(hash())?.scrollIntoView({ behavior: "instant" });
    return () => observer.disconnect();
  }, []);

  function goTo(event, id) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    setActive(id);
  }

  return (
    <nav className="marketing-nav" aria-label="Основное меню">
      {sections.map(([id, title]) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? "page" : undefined}
          onClick={(event) => goTo(event, id)}>{title}</a>
      ))}
    </nav>
  );
}
