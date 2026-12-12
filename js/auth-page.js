const KEY = "marshrut_auth";

const ROLES = {
  customer: {
    id: "customer",
    label: "Заказчик",
    short: "Заказчик",
    hint: "Компания внедряет ИИ: диагностика, каталог, пилоты и KPI",
    destination: "/app/overview.html",
  },
  executor: {
    id: "executor",
    label: "Исполнитель",
    short: "Исполнитель",
    hint: "Интегратор или команда: профиль, решения, заявки и кейсы",
    destination: "/executor/",
  },
};

function getAuth() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data?.role && ROLES[data.role]) return data;
  } catch {
    /* ignore */
  }
  return null;
}

function setAuth(payload) {
  const entry = {
    role: payload.role,
    email: String(payload.email || "").trim(),
    displayName: String(payload.displayName || "").trim(),
    mode: payload.mode === "register" ? "register" : "login",
    at: Date.now(),
  };
  localStorage.setItem(KEY, JSON.stringify(entry));
  return entry;
}

window.MarshrutAuth = { KEY, ROLES, get: getAuth, set: setAuth };

const roleInputs = () => document.querySelectorAll('input[name="auth-role"]');
const form = document.getElementById("auth-form");
const modeSwitchText = document.getElementById("auth-mode-switch-text");
const modeSwitchAction = document.getElementById("auth-mode-switch-action");
const orgField = document.getElementById("auth-org-field");
const orgLabel = document.getElementById("auth-org-label");
const orgInput = document.getElementById("auth-org");
const submitBtn = document.getElementById("auth-submit");
const formBadge = document.getElementById("auth-form-badge");

let mode = "login";

function selectedRole() {
  const checked = document.querySelector('input[name="auth-role"]:checked');
  return checked?.value === "executor" ? "executor" : "customer";
}

function destination(role) {
  return ROLES[role]?.destination ?? ROLES.customer.destination;
}

function syncRoleCards() {
  const role = selectedRole();
  document.querySelectorAll("[data-auth-role-card]").forEach((btn) => {
    const active = btn.dataset.authRoleCard === role;
    btn.classList.toggle("is-selected", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  updateCopy();
  document.body.dataset.authRole = selectedRole();
}

function updateCopy() {
  const role = selectedRole();
  const meta = ROLES[role];
  const verb = mode === "register" ? "Зарегистрироваться" : "Войти";
  document.body.dataset.authMode = mode;
  if (formBadge) {
    formBadge.textContent =
      role === "customer" ? "Кабинет заказчика" : "Кабинет исполнителя";
  }
  submitBtn.textContent = `${verb} как ${meta.short.toLowerCase()}`;
  orgLabel.textContent = role === "customer" ? "Компания" : "Команда / студия";
  orgInput.placeholder = role === "customer" ? "ООО «Ваша компания»" : "AI Integrator Team";
  orgField.hidden = mode !== "register";

  if (modeSwitchText && modeSwitchAction) {
    if (mode === "login") {
      modeSwitchText.textContent = "У вас ещё нет аккаунта?";
      modeSwitchAction.textContent = "Зарегистрироваться";
      modeSwitchAction.dataset.authModeToggle = "register";
    } else {
      modeSwitchText.textContent = "Уже есть аккаунт?";
      modeSwitchAction.textContent = "Войти";
      modeSwitchAction.dataset.authModeToggle = "login";
    }
  }
}

function setMode(next) {
  mode = next === "register" ? "register" : "login";
  const passInput = document.getElementById("auth-pass");
  if (passInput) {
    passInput.autocomplete = mode === "register" ? "new-password" : "current-password";
  }
  updateCopy();
}

roleInputs().forEach((input) => {
  input.addEventListener("change", syncRoleCards);
});

document.querySelectorAll("[data-auth-role-card]").forEach((card) => {
  card.addEventListener("click", () => {
    const role = card.dataset.authRoleCard;
    const input = document.querySelector(`input[name="auth-role"][value="${role}"]`);
    if (input) {
      input.checked = true;
      syncRoleCards();
    }
  });
});

modeSwitchAction?.addEventListener("click", () => {
  setMode(modeSwitchAction.dataset.authModeToggle);
});

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const role = selectedRole();
  const email = document.getElementById("auth-email").value.trim();
  const displayName =
    mode === "register"
      ? orgInput.value.trim()
      : role === "customer"
        ? "ООО «Демо Ритейл»"
        : "Команда интегратора";

  setAuth({
    role,
    email,
    displayName: displayName || (role === "customer" ? "Компания заказчика" : "Исполнитель"),
    mode,
  });

  window.location.href = destination(role);
});

const params = new URLSearchParams(window.location.search);
const urlRole = params.get("role");
if (urlRole === "executor" || urlRole === "customer") {
  const input = document.querySelector(`input[name="auth-role"][value="${urlRole}"]`);
  if (input) input.checked = true;
}
setMode(params.get("mode") === "register" ? "register" : "login");
syncRoleCards();