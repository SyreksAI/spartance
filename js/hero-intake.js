(() => {
  const form = document.getElementById("heroIntake");
  const input = document.getElementById("problemInput");
  const preview = document.getElementById("heroPreview");
  if (!form || !input || !preview) return;

  const els = {
    title: document.getElementById("previewTitle"),
    badge: document.getElementById("previewStatusBadge"),
    progress: document.getElementById("previewProgress"),
    stage: document.getElementById("previewStage"),
    problem: document.getElementById("outProblem"),
    solution: document.getElementById("outSolution"),
    effect: document.getElementById("outEffect"),
    pilot: document.getElementById("outPilot"),
    status: document.getElementById("outStatus"),
  };

  const scenarios = [
    {
      match: (t) => /поддерж|чат|l1|обращен|клиент/.test(t),
      build: (raw) => ({
        problem: raw,
        solution: "ИИ-ассистент L1 с RAG по регламентам и FAQ",
        effect: "−22–28% нагрузки · ориентир экономии 1,1–1,3 млн ₽/год",
        pilot: "14 дней · 200 диалогов · KPI: доля автоответов без эскалации",
      }),
    },
    {
      match: (t) => /склад|запас|логист|отгруз/.test(t),
      build: (raw) => ({
        problem: raw,
        solution: "Прогноз спроса и ИИ-подсказки по пополнению запасов",
        effect: "−12–18% излишков · сокращение out-of-stock на 8–15%",
        pilot: "21 день · 3 SKU-категории · KPI: точность прогноза ≥ 85%",
      }),
    },
    {
      match: (t) => /документ|договор|юрист|согласован/.test(t),
      build: (raw) => ({
        problem: raw,
        solution: "Извлечение полей и маршрутизация договоров (IDP + workflow)",
        effect: "−30–40% времени юристов на типовые проверки",
        pilot: "14 дней · 150 документов · KPI: доля авторазбора без ошибок",
      }),
    },
  ];

  function analyze(text) {
    const trimmed = text.trim();
    const t = trimmed.toLowerCase();
    const scenario = scenarios.find((s) => s.match(t));
    if (scenario) return scenario.build(trimmed);
    return {
      problem: trimmed,
      solution: "Пилотный сценарий автоматизации с ИИ под ваш процесс (уточнение на шаге 2)",
      effect: "Ориентир эффекта после уточнения данных · демо-оценка",
      pilot: "14 дней · согласованный KPI · масштаб по результатам пилота",
    };
  }

  function setBadge(el, text, className) {
    el.textContent = text;
    el.className = className;
  }

  function renderResult(data) {
    els.problem.textContent = data.problem;
    els.solution.textContent = data.solution;
    els.effect.textContent = data.effect;
    els.pilot.textContent = data.pilot;
    els.status.innerHTML = '<span class="status status-warning">Ожидает согласования ТЗ</span>';
    els.title.textContent = "Рабочее пространство · Диагностика #D-" + String(Math.floor(2800 + Math.random() * 200));
    setBadge(els.badge, "В работе", "status status-info");
    els.progress.style.width = "50%";
    els.stage.textContent = "Этап 2 из 4 · черновик сформирован (демо)";
    preview.classList.add("is-ready");
    [els.problem, els.solution, els.effect, els.pilot].forEach((el) => el.classList.remove("preview-placeholder"));
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) {
      input.classList.add("input-error");
      input.focus();
      return;
    }
    input.classList.remove("input-error");
    form.classList.add("is-loading");
    els.status.innerHTML = '<span class="status status-info">Обработка…</span>';

    window.setTimeout(() => {
      renderResult(analyze(value));
      form.classList.remove("is-loading");
    }, 650);
  });
})();