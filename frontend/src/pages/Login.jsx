import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../auth";
import Icon from "../components/Icon";
import { errorText } from "../api";

export default function Login() {
  const { user, login, loading } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!loading && user) {
    return <Navigate to={location.state?.from || "/"} replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form.username.trim(), form.password);
    } catch (err) {
      setError(errorText(err) || "Неверный логин или пароль.");
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      admin: { username: "admin", password: "admin12345" },
      storekeeper: { username: "sklad", password: "sklad12345" },
      viewer: { username: "viewer", password: "viewer12345" },
    };
    setForm(creds[role]);
    setError("");
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-inner">
          <span className="brand-mark large">
            <Icon name="equipment" size={26} />
          </span>
          <h1>ИТ-Учёт</h1>
          <p>
            Информационная система учёта компьютерного оборудования: инвентаризация,
            выдача и перемещение техники, ремонт, списание и отчётность.
          </p>
          <ul className="auth-features">
            <li>
              <Icon name="check" size={16} /> Единый реестр техники с инвентарными номерами
            </li>
            <li>
              <Icon name="check" size={16} /> История операций за каждым устройством
            </li>
            <li>
              <Icon name="check" size={16} /> Роли пользователей и разграничение доступа
            </li>
            <li>
              <Icon name="check" size={16} /> Отчёты по стоимости, типам и помещениям
            </li>
          </ul>
        </div>
      </div>

      <div className="auth-form-side">
        <form className="auth-card" onSubmit={submit}>
          <h2>Вход в систему</h2>
          <p className="auth-subtitle">Введите учётные данные, выданные администратором</p>

          {error && <div className="alert alert-error">{error}</div>}

          <label className="field">
            <span className="field-label">Логин</span>
            <input
              className="input"
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              autoComplete="username"
              required
              autoFocus
            />
          </label>
          <label className="field">
            <span className="field-label">Пароль</span>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              autoComplete="current-password"
              required
            />
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Проверка…" : "Войти"}
          </button>

          <div className="demo-creds">
            <span>Демо-доступ:</span>
            <button type="button" onClick={() => fillDemo("admin")}>
              Администратор
            </button>
            <button type="button" onClick={() => fillDemo("storekeeper")}>
              Кладовщик
            </button>
            <button type="button" onClick={() => fillDemo("viewer")}>
              Наблюдатель
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
