import { mountPage } from "../mountPage.jsx";
import logo from "../../../assets/impleo-logo.jpg";

function LoginPage() {
  return (
    <>
      <div className="container" style={{ maxWidth: "400px", paddingTop: "80px" }}>
      <a className="brand" href="index.html" style={{ marginBottom: "32px" }}><img className="brand-logo" src={logo} alt="impleo" width="148" height="38" decoding="async" /></a>
      <h1 style={{ fontSize: "var(--text-page)", fontWeight: "600", color: "var(--text)", marginBottom: "8px" }}>Вход</h1>
      <p style={{ marginBottom: "24px" }}>Корпоративный доступ к рабочему пространству.</p>
      <form className="card card-pad stack-4" action="app/overview.html">
        <div className="field">
          <label htmlFor="email">Рабочий email</label>
          <input className="input" id="email" type="email" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="pass">Пароль</label>
          <input className="input" id="pass" type="password" autoComplete="current-password" required />
        </div>
        <button className="btn btn-primary" type="submit" style={{ width: "100%" }}>Войти</button>
        <p className="demo-label">Демо: форма ведёт в кабинет без проверки учётных данных.</p>
      </form>
    </div>
    </>
  );
}

mountPage(LoginPage);
