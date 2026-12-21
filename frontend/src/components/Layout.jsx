import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import api, { errorText } from "../api";
import { useAuth } from "../auth";
import Icon from "./Icon";
import Modal from "./Modal";
import { useToast } from "./Toast";

const NAV_SECTIONS = [
  {
    title: "Рабочее пространство",
    items: [
      { to: "/", label: "Панель управления", icon: "dashboard", end: true },
      { to: "/equipment", label: "Оборудование", icon: "equipment" },
      { to: "/movements", label: "Перемещения", icon: "movement" },
      { to: "/repairs", label: "Ремонты", icon: "repair" },
      { to: "/write-offs", label: "Списания", icon: "writeoff" },
    ],
  },
  {
    title: "Аналитика",
    items: [{ to: "/reports", label: "Отчёты", icon: "reports" }],
  },
  {
    title: "Справочники",
    items: [
      { to: "/types", label: "Типы оборудования", icon: "tags" },
      { to: "/locations", label: "Помещения", icon: "building" },
      { to: "/employees", label: "Сотрудники", icon: "employees" },
    ],
  },
];

const TITLES = {
  "/": "Панель управления",
  "/equipment": "Оборудование",
  "/movements": "Журнал перемещений",
  "/repairs": "Ремонты",
  "/write-offs": "Списания",
  "/reports": "Отчёты",
  "/types": "Типы оборудования",
  "/locations": "Помещения",
  "/employees": "Сотрудники",
  "/users": "Пользователи системы",
};

function ChangePasswordModal({ onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({ old_password: "", new_password: "", repeat: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (form.new_password !== form.repeat) {
      setError("Новые пароли не совпадают.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api.post("/auth/change-password/", {
        old_password: form.old_password,
        new_password: form.new_password,
      });
      toast.success("Пароль изменён");
      onClose();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Смена пароля"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" form="change-password" className="btn btn-primary" disabled={saving}>
            {saving ? "Сохранение…" : "Сохранить"}
          </button>
        </>
      }
    >
      <form id="change-password" onSubmit={submit} className="form-stack">
        {error && <div className="alert alert-error">{error}</div>}
        <label className="field">
          <span className="field-label">Текущий пароль</span>
          <input
            className="input"
            type="password"
            value={form.old_password}
            onChange={(e) => setForm({ ...form, old_password: e.target.value })}
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Новый пароль</span>
          <input
            className="input"
            type="password"
            value={form.new_password}
            onChange={(e) => setForm({ ...form, new_password: e.target.value })}
            required
            minLength={6}
          />
        </label>
        <label className="field">
          <span className="field-label">Повторите новый пароль</span>
          <input
            className="input"
            type="password"
            value={form.repeat}
            onChange={(e) => setForm({ ...form, repeat: e.target.value })}
            required
            minLength={6}
          />
        </label>
      </form>
    </Modal>
  );
}

export default function Layout() {
  const { user, logout, canEdit, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items,
  }));
  if (isAdmin) {
    sections.push({
      title: "Администрирование",
      items: [{ to: "/users", label: "Пользователи", icon: "users" }],
    });
  }

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">
            <Icon name="equipment" size={20} />
          </span>
          <div>
            <strong>ИТ-Учёт</strong>
            <small>компьютерная техника</small>
          </div>
        </div>

        <nav className="sidebar-nav">
          {sections.map((section) => (
            <div key={section.title} className="nav-section">
              <span className="nav-section-title">{section.title}</span>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                >
                  <Icon name={item.icon} size={18} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="avatar">
              {(user?.display_name || "?").slice(0, 1).toUpperCase()}
            </span>
            <div className="sidebar-user-info">
              <strong>{user?.display_name}</strong>
              <small>{user?.role_display}</small>
            </div>
          </div>
          <span className={`mode-pill ${canEdit ? "mode-edit" : "mode-view"}`}>
            {canEdit ? "Режим редактирования" : "Только просмотр"}
          </span>
        </div>
      </aside>

      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn-icon topbar-burger"
              onClick={() => setSidebarOpen(true)}
              aria-label="Открыть меню"
            >
              <Icon name="menu" />
            </button>
            <div>
              <h1>{TITLES[location.pathname] || "ИТ-Учёт"}</h1>
              <p className="topbar-subtitle">
                Информационная система учёта компьютерного оборудования
              </p>
            </div>
          </div>

          <div className="user-menu">
            <button
              type="button"
              className="user-chip"
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span className="avatar small">{(user?.display_name || "?").slice(0, 1)}</span>
              <span className="user-chip-name">{user?.username}</span>
            </button>
            {menuOpen && (
              <div className="dropdown">
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setPasswordOpen(true);
                  }}
                >
                  <Icon name="key" size={16} /> Сменить пароль
                </button>
                <button type="button" className="dropdown-item danger" onClick={signOut}>
                  <Icon name="logout" size={16} /> Выйти
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="page">
          <Outlet />
        </main>
      </div>

      {passwordOpen && <ChangePasswordModal onClose={() => setPasswordOpen(false)} />}
    </div>
  );
}
