const tokenKey = "sparta_admin_token";
const apiBase = `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api`;
const loginView = document.querySelector("#login-view");
const dashboard = document.querySelector("#dashboard");
const logout = document.querySelector("#logout");
const loginError = document.querySelector("#login-error");
const dashboardError = document.querySelector("#dashboard-error");

function showLogin() {
  sessionStorage.removeItem(tokenKey);
  loginView.hidden = false;
  dashboard.hidden = true;
  logout.hidden = true;
}

function showDashboard() {
  loginView.hidden = true;
  dashboard.hidden = false;
  logout.hidden = false;
}

async function loadStats() {
  const response = await fetch(`${apiBase}/admin/stats`, { headers: { Authorization: `Bearer ${sessionStorage.getItem(tokenKey)}` } });
  if (response.status === 401) { showLogin(); throw new Error("Сессия истекла. Войдите снова."); }
  if (!response.ok) throw new Error("Не удалось загрузить статистику");
  const data = await response.json();
  const labels = { users: "Всего пользователей", customers: "Заказчики", executors: "Исполнители", new_users_7d: "Новые за 7 дней", organizations: "Организации", tasks: "Задачи", diagnostics: "Диагностики", pilots: "Пилоты" };
  const stats = document.querySelector("#stats");
  stats.replaceChildren(...Object.entries(labels).map(([key, label]) => {
    const tile = document.createElement("article");
    tile.className = "admin-stat card";
    const name = document.createElement("span");
    name.textContent = label;
    const value = document.createElement("strong");
    value.textContent = Number(data.totals[key] || 0).toLocaleString("ru-RU");
    tile.append(name, value);
    return tile;
  }));
  const tbody = document.querySelector("#users");
  tbody.replaceChildren(...data.recent_users.map((user) => {
    const row = document.createElement("tr");
    for (const value of [user.name, user.email, user.role === "executor" ? "Исполнитель" : "Заказчик", user.organization, new Date(user.created_at).toLocaleString("ru-RU")]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  }));
  if (!data.recent_users.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "Пока нет зарегистрированных пользователей";
    row.append(cell);
    tbody.append(row);
  }
  document.querySelector("#updated-at").textContent = `Обновлено: ${new Date().toLocaleTimeString("ru-RU")}`;
}

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  loginError.textContent = "";
  const button = event.currentTarget.querySelector("button");
  button.disabled = true;
  try {
    const response = await fetch(`${apiBase}/admin/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: document.querySelector("#admin-password").value }) });
    const body = await response.json();
    if (!response.ok) throw new Error(body.detail || "Ошибка входа");
    sessionStorage.setItem(tokenKey, body.access_token);
    document.querySelector("#admin-password").value = "";
    showDashboard();
    await loadStats();
  } catch (error) { loginError.textContent = error.message; }
  finally { button.disabled = false; }
});

document.querySelector("#refresh").addEventListener("click", async () => {
  dashboardError.textContent = "";
  try { await loadStats(); } catch (error) { dashboardError.textContent = error.message; }
});
logout.addEventListener("click", showLogin);
if (sessionStorage.getItem(tokenKey)) {
  loadStats().then(showDashboard).catch(() => showLogin());
}
