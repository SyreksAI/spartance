import { authenticateAccount, ROLES as PLATFORM_ROLES } from "./platform-auth.js";

const ROLES = {
  customer: {
    id: "customer",
    label: "Заказчик",
    short: "Заказчик",
    hint: "Компания внедряет ИИ: диагностика, каталог, пилоты и KPI",
    destination: PLATFORM_ROLES.customer.destination,
  },
  executor: {
    id: "executor",
    label: "Исполнитель",
    short: "Исполнитель",
    hint: "Интегратор или команда: профиль, решения, заявки и кейсы",
    destination: PLATFORM_ROLES.executor.destination,
  },
};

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

let formError = document.getElementById("auth-form-error");
if (!formError && form) {
  formError = document.createElement("p");
  formError.id = "auth-form-error";
  formError.className = "auth-form-error";
  formError.setAttribute("role", "alert");
  submitBtn?.insertAdjacentElement("beforebegin", formError);
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const role = selectedRole();
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-pass").value;
  const organization = orgInput?.value?.trim() ?? "";
  const displayName =
    mode === "register"
      ? organization
      : role === "customer"
        ? "ООО «Демо Ритейл»"
        : "Команда интегратора";

  if (formError) formError.textContent = "";
  submitBtn.disabled = true;
  try {
    await authenticateAccount({
      mode,
      role,
      email,
      password,
      organization,
      displayName,
    });
    window.location.href = destination(role);
  } catch (err) {
    if (formError) {
      formError.textContent = err instanceof Error ? err.message : "Не удалось войти";
    }
  } finally {
    submitBtn.disabled = false;
  }
});

const params = new URLSearchParams(window.location.search);
const urlRole = params.get("role");
if (urlRole === "executor" || urlRole === "customer") {
  const input = document.querySelector(`input[name="auth-role"][value="${urlRole}"]`);
  if (input) input.checked = true;
}
setMode(params.get("mode") === "register" ? "register" : "login");
syncRoleCards();