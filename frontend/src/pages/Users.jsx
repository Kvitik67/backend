import CrudPage from "../components/CrudPage";

const ROLES = [
  { value: "admin", label: "Администратор" },
  { value: "storekeeper", label: "Кладовщик" },
  { value: "viewer", label: "Наблюдатель" },
];

export default function Users() {
  return (
    <CrudPage
      title="Пользователи системы"
      subtitle="Учётные записи и роли: администратор, кладовщик, наблюдатель"
      endpoint="/users/"
      createLabel="Новый пользователь"
      searchPlaceholder="Поиск по логину, имени, e-mail…"
      emptyText="Пользователей нет"
      filters={[{ name: "role", label: "Все роли", options: ROLES }]}
      columns={[
        {
          key: "username",
          label: "Пользователь",
          render: (row) => (
            <div className="cell-main">
              <strong>{row.username}</strong>
              <small>{row.display_name}</small>
            </div>
          ),
        },
        { key: "email", label: "E-mail", render: (row) => row.email || "—" },
        { key: "role_display", label: "Роль" },
        {
          key: "is_active",
          label: "Статус",
          render: (row) => (
            <span className={`badge ${row.is_active ? "badge-in_stock" : "badge-muted"}`}>
              {row.is_active ? "Активен" : "Заблокирован"}
            </span>
          ),
        },
      ]}
      fields={[
        { name: "username", label: "Логин", required: true },
        { name: "first_name", label: "Имя" },
        { name: "last_name", label: "Фамилия" },
        { name: "email", label: "E-mail", type: "email" },
        { name: "role", label: "Роль", type: "select", options: ROLES, required: true },
        {
          name: "is_active",
          label: "Доступ",
          type: "checkbox",
          checkboxLabel: "Учётная запись активна",
          defaultValue: true,
        },
        {
          name: "password",
          label: "Пароль",
          type: "password",
          requiredOnCreate: true,
          hint: "При редактировании оставьте пустым, чтобы не менять пароль",
        },
      ]}
    />
  );
}
