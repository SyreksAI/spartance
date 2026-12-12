import { useEffect, useId, useRef, useState } from "react";
import { availability, industries, levels, skillOptions, splitList, webUrl } from "./data.js";
import TeamAvatar from "./TeamAvatar.jsx";

function IndustryPicker({ selected }) {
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
        {options.map((option) => <option key={option} value={option}>{option === availability[0] ? "Принимает заявки" : option}</option>)}
      </select>
    </div>
  );
}

function ProfileFields({ profile, photo, onPhoto, loadingPhoto }) {
  const fileInput = useRef(null);

  return (
    <>
      <div className="executor-photo-picker">
        <button type="button" className="executor-photo-trigger" onClick={() => fileInput.current.click()}
          disabled={loadingPhoto} aria-label="Загрузить фото профиля">
          <TeamAvatar name={profile.name} photo={photo.url} />
          <span className="executor-photo-plus" aria-hidden="true">+</span>
        </button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden
          onChange={(event) => {
            const file = event.target.files[0];
            event.target.value = "";
            if (file) onPhoto(file);
          }} />
        <div>
          <strong>Фото профиля</strong>
          <p>JPG, PNG или WebP до 2 МБ</p>
          {photo.url && <button type="button" className="btn btn-ghost btn-sm" disabled={loadingPhoto}
            onClick={() => onPhoto(null)}>Удалить фото</button>}
          {photo.error && <p className="executor-photo-error" role="alert">{photo.error}</p>}
        </div>
      </div>
      <Field label="Имя или название команды" name="name" defaultValue={profile.name} maxLength={100} required />
      <Field label="Город работы" name="city" defaultValue={profile.city} maxLength={100} />
      <Field label="Сторонняя ссылка" name="externalUrl" type="url" placeholder="https://ваш-сайт.рф"
        defaultValue={profile.externalUrl ?? ""} maxLength={2000} />
      <Field label="Специализация" name="description" multiline rows={3} defaultValue={profile.description} maxLength={800} required />
      <div className="executor-form-grid">
        <Field label="Опыт работы" name="experience" defaultValue={profile.experience} maxLength={80} required />
        <SelectField label="Доступность" name="availability" options={availability} defaultValue={profile.availability} />
      </div>
    </>
  );
}

const customSkill = "__custom__";

function SkillFields({ skills }) {
  const [selected, setSelected] = useState("");
  const id = useId();
  const existing = new Set(skills.map((skill) => skill.name.toLocaleLowerCase("ru")));

  return (
    <>
      <div className="field executor-field">
        <label htmlFor={id}>Навык</label>
        <select id={id} className="select" name="skillChoice" required value={selected}
          onChange={(event) => {
            event.currentTarget.setCustomValidity("");
            setSelected(event.target.value);
          }}>
          <option value="" disabled>Выберите навык</option>
          {skillOptions.map((option) => {
            const added = existing.has(option.toLocaleLowerCase("ru"));
            return <option value={option} key={option} disabled={added}>{option}{added ? " — уже добавлен" : ""}</option>;
          })}
          <option value={customSkill}>Другой навык</option>
        </select>
      </div>
      {selected === customSkill && <Field label="Название навыка" name="name" maxLength={100} required />}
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
  technologies: "Технологии",
  industries: "Отрасли",
  skill: "Добавить навык",
  case: "Добавить кейс",
};

export default function Editor({ kind, state, onSave, onClose, busy, message }) {
  const dialog = useRef(null);
  const [photo, setPhoto] = useState({ url: state.profile.logo, error: "" });
  const [loadingPhoto, setLoadingPhoto] = useState(false);

  function changePhoto(file) {
    if (!file) {
      setPhoto({ url: "", error: "" });
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setPhoto((current) => ({ ...current, error: "Выберите JPG, PNG или WebP размером до 2 МБ." }));
      return;
    }

    setLoadingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => setPhoto({ url: reader.result, error: "" });
    reader.onerror = () => setPhoto((current) => ({ ...current, error: "Не удалось прочитать файл." }));
    reader.onloadend = () => setLoadingPhoto(false);
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function submit(event) {
    event.preventDefault();
    if (busy || loadingPhoto) return;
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
      const custom = values.skillChoice === customSkill;
      const name = custom ? values.name : values.skillChoice;
      const duplicate = state.skills.some((skill) => skill.name.toLocaleLowerCase("ru") === name.toLocaleLowerCase("ru"));
      if (duplicate) return reject(custom ? form.elements.name : form.elements.skillChoice, "Этот навык уже добавлен.");
      onSave({ ...state, skills: [...state.skills, { name, level: values.level }] }, "Навык добавлен");
      return;
    }

    if (kind === "case" && !values.link && !values.image) {
      return reject(form.elements.link, "Добавьте ссылку на проект или изображение.");
    }

    if (kind === "profile") {
      const profile = { ...state.profile, ...values, logo: photo.url };
      onSave({ ...state, profile }, "Профиль обновлён");
      return;
    }

    if (kind === "technologies") {
      const profile = { ...state.profile, technologies: splitList(values.technologies) };
      onSave({ ...state, profile }, "Технологии обновлены");
      return;
    }

    if (kind === "industries") {
      const profile = { ...state.profile, industries: data.getAll("industries") };
      onSave({ ...state, profile }, "Отрасли обновлены");
      return;
    }

    values.technologies = splitList(values.technologies);
    if (values.technologies.length === 0) return reject(form.elements.technologies, "Укажите хотя бы одну технологию.");
    const newCase = { ...values, id: crypto.randomUUID(), confirmed: false };
    onSave({ ...state, cases: [newCase, ...state.cases] }, "Кейс добавлен");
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
          {kind === "profile" && <ProfileFields profile={state.profile} photo={photo}
            loadingPhoto={loadingPhoto} onPhoto={changePhoto} />}
          {kind === "technologies" && <Field label="Технологии через запятую" name="technologies"
            defaultValue={state.profile.technologies.join(", ")} maxLength={300} />}
          {kind === "industries" && <IndustryPicker selected={state.profile.industries} />}
          {kind === "skill" && <SkillFields skills={state.skills} />}
          {kind === "case" && <CaseFields />}
        </div>
        {message && <p className="card-pad" role="status">{message}</p>}
        <footer className="executor-dialog-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary" disabled={busy || loadingPhoto}>Сохранить</button>
        </footer>
      </form>
    </dialog>
  );
}
