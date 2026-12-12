const removeHeroLinks = () => document.querySelectorAll('.hero-links').forEach((element) => element.remove());
removeHeroLinks();
const addThemeFilter = () => {
  const filters = document.querySelector('.project-filters');
  if (!filters || filters.querySelector('.theme-filter')) return;
  const wrapper = document.createElement('label');
  wrapper.className = 'filter-label theme-filter';
  wrapper.textContent = 'Тематика';
  const select = document.createElement('select');
  select.className = 'theme-select';
  select.innerHTML = '<option value="all">Все тематики</option><option value="ai">AI и автоматизация</option><option value="sales">Продажи и CRM</option><option value="support">Поддержка</option><option value="ops">Операции</option><option value="docs">Документы</option>';
  select.addEventListener('change', () => {
    const labels = { all: 'Все проекты', ai: 'Все проекты', sales: 'Продажи и CRM', support: 'Поддержка', ops: 'Операции', docs: 'Документы' };
    const button = [...document.querySelectorAll('.category')].find((item) => item.textContent.includes(labels[select.value]));
    if (button) button.click();
  });
  wrapper.append(select);
  filters.querySelector('.filter-label')?.after(wrapper);
  const recommendation = document.createElement('div');
  recommendation.className = 'customer-ai-card';
  recommendation.innerHTML = '<strong>Подбор по профилю заказчика</strong><p>AI проанализирует ваши критерии и покажет подходящие проекты.</p><button type="button" disabled>Скоро будет доступно</button>';
  filters.append(recommendation);
};
const observer = new MutationObserver(() => { removeHeroLinks(); addThemeFilter(); });
observer.observe(document.body, { childList: true, subtree: true });
addThemeFilter();

document.addEventListener('click', async (event) => {
  const submit = event.target.closest('.publish-submit');
  if (!submit) return;
  const modal = submit.closest('.publish-modal-card');
  const fields = [...modal.querySelectorAll('input, select, textarea')];
  const [title, category, description] = fields.map((field) => field.value.trim());
  if (!title || !description) return;
  submit.disabled = true;
  submit.textContent = 'Отправляем...';
  try {
    const response = await fetch(`${apiBase}/projects`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, description, category: category === 'Продажи и CRM' ? 'sales' : category === 'Поддержка' ? 'support' : category === 'Операции' ? 'ops' : 'docs', format: 'ready', price: 100000, timeline: 'пилот 14 дней', seller_name: 'Новый исполнитель' }) });
    if (!response.ok) throw new Error('API error');
    submit.textContent = 'Проект отправлен';
  } catch { submit.disabled = false; submit.textContent = 'Ошибка — повторить'; }
});
const apiBase = `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api`;

