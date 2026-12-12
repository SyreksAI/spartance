import { useCallback, useState } from "react";

const STEPS = [
  {
    id: "diagnostika",
    phase: "01",
    title: "Диагностика",
    tagline: "Из хаоса — в задачу",
    body: "Структурированный анализ процесса и формирование бизнес-задачи.",
    chips: ["Процесс", "Гипотеза", "Scope"],
    hue: "168",
  },
  {
    id: "tz",
    phase: "02",
    title: "ТЗ и расчёт",
    tagline: "Цифры до старта",
    body: "Оценка эффекта, бюджет и критерии пилота.",
    chips: ["ROI", "Бюджет", "KPI пилота"],
    hue: "199",
  },
  {
    id: "tandem",
    phase: "03",
    title: "Тандем и песочница",
    tagline: "Безопасный прогон",
    body: "Подбор исполнителя, изолированная среда, эскроу.",
    chips: ["Тандем", "Sandbox", "Эскроу"],
    hue: "262",
  },
  {
    id: "kpi",
    phase: "04",
    title: "Результат по KPI",
    tagline: "Решение о масштабе",
    body: "Подтверждение метрик и решение о масштабировании.",
    chips: ["Метрики", "Отчёт", "Roll-out"],
    hue: "142",
  },
];

function StepIcon({ id }) {
  const icons = {
    diagnostika: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4l2.5 2.5" />
      </>
    ),
    tz: (
      <>
        <path d="M6 18V8l6-4 6 4v10" />
        <path d="M9 11h6" />
        <path d="M9 15h4" />
      </>
    ),
    tandem: (
      <>
        <path d="M8 12a4 4 0 1 0 8 0" />
        <path d="M6 20v-1a6 6 0 0 1 12 0v1" />
        <path d="M16 10l3-2v6l-3-2" />
      </>
    ),
    kpi: (
      <>
        <path d="M4 18V6" />
        <path d="M4 14l4-4 4 2 6-6" />
        <path d="M4 18h16" />
      </>
    ),
  };

  return (
    <svg
      className="journey-stop__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[id]}
    </svg>
  );
}

export default function ImplementationJourney() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  const onKey = useCallback(
    (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      setActive((i) => {
        if (e.key === "ArrowRight") return Math.min(STEPS.length - 1, i + 1);
        return Math.max(0, i - 1);
      });
    },
    []
  );

  return (
    <div className="journey-section__wrap">
      <div className="journey-creative">
        <div className="journey-creative__aurora" aria-hidden="true" />
        <div className="journey-creative__grid" aria-hidden="true" />

        <header className="journey-masthead">
          <p className="journey-masthead__kicker">Маршрут внедрения</p>
          <h2 className="journey-masthead__title" id="journey-heading">
            Как работает внедрение
          </h2>
          <p className="journey-masthead__lead">
            Четыре контрольные точки от диагностики до подтверждённого результата. Выберите этап на линии — справа
            раскроется суть шага.
          </p>
        </header>

        <div
          className="journey-board"
          role="group"
          aria-labelledby="journey-heading"
          onKeyDown={onKey}
        >
          <div className="journey-board__viz" aria-hidden="true">
            <svg className="journey-board__svg" viewBox="0 0 960 220" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="journey-route-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(168 72% 42%)" />
                  <stop offset="35%" stopColor="hsl(199 80% 46%)" />
                  <stop offset="68%" stopColor="hsl(262 70% 58%)" />
                  <stop offset="100%" stopColor="hsl(142 58% 40%)" />
                </linearGradient>
              </defs>
              <path
                className="journey-board__path-bg"
                d="M 48 148 C 180 52, 260 52, 340 128 S 520 196, 620 108 S 780 40, 912 132"
              />
              <path
                className="journey-board__path-flow"
                pathLength="1"
                style={{ "--journey-fill": (active + 1) / STEPS.length }}
                d="M 48 148 C 180 52, 260 52, 340 128 S 520 196, 620 108 S 780 40, 912 132"
              />
              {[
                [48, 148],
                [340, 128],
                [620, 108],
                [912, 132],
              ].map(([cx, cy], i) => (
                <circle
                  key={STEPS[i].id}
                  className={`journey-board__node-dot${i <= active ? " is-lit" : ""}${i === active ? " is-current" : ""}`}
                  style={{ "--node-hue": STEPS[i].hue }}
                  cx={cx}
                  cy={cy}
                  r={i === active ? 9 : 6}
                />
              ))}
            </svg>
          </div>

          <ol className="journey-stops" aria-label="Этапы внедрения">
            {STEPS.map((s, i) => {
              const isActive = i === active;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    className={`journey-stop${isActive ? " is-active" : ""}${i < active ? " is-done" : ""}`}
                    style={{ "--stop-hue": s.hue }}
                    aria-pressed={isActive}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                  >
                    <span className="journey-stop__marker">
                      <span className="journey-stop__phase">{s.phase}</span>
                      <span className="journey-stop__icon-wrap">
                        <StepIcon id={s.id} />
                      </span>
                    </span>
                    <span className="journey-stop__copy">
                      <span className="journey-stop__title">{s.title}</span>
                      <span className="journey-stop__tagline">{s.tagline}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <article
            key={step.id}
            className="journey-reveal"
            style={{ "--reveal-hue": step.hue }}
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="journey-reveal__scan" aria-hidden="true" />
            <p className="journey-reveal__phase">
              Этап {step.phase}
              <span className="journey-reveal__divider" aria-hidden="true">
                /
              </span>
              04
            </p>
            <h3 className="journey-reveal__title">{step.title}</h3>
            <p className="journey-reveal__body">{step.body}</p>
            <ul className="journey-reveal__chips">
              {step.chips.map((chip) => (
                <li key={chip}>{chip}</li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </div>
  );
}