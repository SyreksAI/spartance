import { useEffect, useId, useRef } from "react";
import { availability, industries, levels, skillOptions, splitList, webUrl } from "./data.js";

export function IndustryPicker({ selected }) {
  return (
    <fieldset className="executor-industries">
      <legend>Отрасли</legend>
      <div className="executor-options">
        {industries.map((name) => (
          <label key={name}>
            <input type="checkbox" name="industries" value={name} defaultChecked={selected.includes(name)} />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Field({ label, multiline, ...props }) {
  const Control = multiline ? "textarea" : "input";
  return (
    <label className="field executor-field">
      <span>{label}</span>
      <Control className="input" {...props} />
    </label>
  );
}

function SelectField({ label, name, options, defaultValue }) {
  const id = useId();
  return (
    <div className="field executor-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" name={name} defaultValue={defaultValue} required>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </div>
  );
}

function ProfileFields({ profile }) {
  return (
    <>
      <Field label="Имя или название команды" name="name" defaultValue={profile.name} maxLength={100} required />
      <Field label="Ссылка на фотографию или логотип" name="logo" type="url" defaultValue={profile.logo} />
      <Field label="Специализация" name="description" multiline rows={3} defaultValue={profile.description} maxLength={800} required />
      <Field label="Технологии через запятую" name="technologies" defaultValue={profile.technologies.join(", ")} maxLength={300} />
      <IndustryPicker selected={profile.industries} />
      <div className="executor-form-grid">
        <Field label="Опыт работы" name="experience" defaultValue={profile.experience} maxLength={80} required />
        <Field label="Стоимость пилота, ₽" name="price" type="number" min="0" max="999999999" step="1" defaultValue={profile.price} required />
        <Field label="Срок выполнения" name="duration" defaultValue={profile.duration} maxLength={80} required />
        <SelectField label="Доступность" name="availability" options={availability} defaultValue={profile.availability} />
      </div>
    </>
  );
}

function SkillFields() {
  return (
    <>
      <Field label="Навык" name="name" list="executor-skill-options" maxLength={100}
        placeholder="Выберите из списка или введите свой" required />
      <datalist id="executor-skill-options">
        {skillOptions.map((option) => <option value={option} key={option} />)}
      </datalist>
      <SelectField label="Уровень" name="level" options={levels} defaultValue={levels[0]} />
    </>
  );
}

function CaseFields() {
  return (
    <>
      <Field label="Название проекта" name="title" maxLength={120} required />
      <Field label="Проблема клиента" name="problem" multiline rows={2} maxLength={1000} required />
      <Field label="Что сделали" name="work" multiline rows={2} maxLength={1000} required />
      <Field label="Технологии через запятую" name="technologies" maxLength={300} required />
      <Field label="Результат" name="result" multiline rows={2} maxLength={1000} required />
      <Field label="Подтверждающие цифры" name="metrics" placeholder="Например, 82% вопросов закрыто без менеджера" maxLength={240} required />
      <Field label="Ссылка на проект или отчёт" name="link" type="url" />
      <Field label="Ссылка на изображение" name="image" type="url" />
    </>
  );
}

const titles = {
  profile: "Редактировать профиль",
  skill: "Добавить навык",
  case: "Добавить кейс",
};

export default function Editor({ kind, state, onSave, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries([...data].map(([key, value]) => [key, value.trim()]));

    function reject(input, message) {
      input.setCustomValidity(message);
      input.reportValidity();
    }

    for (const input of form.querySelectorAll("input, textarea")) {
      const value = values[input.name];
      if (input.required && !value) {
        return reject(input, "Заполните это поле.");
      }
      if (input.type === "url" && value && !webUrl(value)) {
        return reject(input, "Введите ссылку, начинающуюся с https:// или http://.");
      }
    }

    if (kind === "skill") {
      const duplicate = state.skills.some((skill) => skill.name.toLocaleLowerCase("ru") === values.name.toLocaleLowerCase("ru"));
      if (duplicate) return reject(form.elements.name, "Этот навык уже добавлен.");
      onSave({ ...state, skills: [...state.skills, { name: values.name, level: values.level }] }, "Навык добавлен");
      return;
    }

    if (kind === "case" && !values.link && !values.image) {
      return reject(form.elements.link, "Добавьте ссылку на проект или изображение.");
    }

    values.technologies = splitList(values.technologies);
    if (kind === "profile") {
      const profile = { ...state.profile, ...values, price: Number(values.price), industries: data.getAll("industries") };
      onSave({ ...state, profile }, "Профиль обновлён");
    } else {
      if (values.technologies.length === 0) return reject(form.elements.technologies, "Укажите хотя бы одну технологию.");
      const newCase = { ...values, id: crypto.randomUUID(), confirmed: false };
      onSave({ ...state, cases: [newCase, ...state.cases] }, "Кейс добавлен");
    }
  }

  return (
    <dialog ref={dialog} className="executor-dialog" aria-labelledby="editor-heading" onCancel={onClose}>
      <form onSubmit={submit} onInput={(event) => {
        event.target.setCustomValidity?.("");
        event.currentTarget.elements.link?.setCustomValidity("");
      }}>
        <header className="executor-dialog-header">
          <h2 id="editor-heading">{titles[kind]}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">×</button>
        </header>
        <div className="executor-dialog-fields">
          {kind === "profile" && <ProfileFields profile={state.profile} />}
          {kind === "skill" && <SkillFields />}
          {kind === "case" && <CaseFields />}
        </div>
        <footer className="executor-dialog-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary">Сохранить</button>
        </footer>
      </form>
    </dialog>
  );
}
