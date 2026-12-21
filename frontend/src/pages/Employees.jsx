import { useAuth } from "../auth";
import CrudPage from "../components/CrudPage";

export default function Employees() {
  const { canEdit } = useAuth();
  return (
    <CrudPage
      title="Сотрудники"
      subtitle="Материально ответственные лица и закреплённая за ними техника"
      endpoint="/employees/"
      canEdit={canEdit}
      createLabel="Новый сотрудник"
      searchPlaceholder="Поиск по ФИО, должности, подразделению…"
      emptyText="Сотрудники ещё не добавлены"
      filters={[
        {
          name: "is_active",
          label: "Все статусы",
          options: [
            { value: "true", label: "Активные" },
            { value: "false", label: "Неактивные" },
          ],
        },
      ]}
      columns={[
        {
          key: "full_name",
          label: "Сотрудник",
          render: (row) => (
            <div className="cell-main">
              <strong>{row.full_name}</strong>
              <small>{row.position || "Должность не указана"}</small>
            </div>
          ),
        },
        { key: "department", label: "Подразделение", render: (row) => row.department || "—" },
        {
          key: "contacts",
          label: "Контакты",
          render: (row) => (
            <div className="cell-main">
              <span>{row.phone || "—"}</span>
              <small>{row.email || "—"}</small>
            </div>
          ),
        },
        { key: "location_name", label: "Помещение", render: (row) => row.location_name || "—" },
        {
          key: "equipment_count",
          label: "Техника",
          align: "right",
          render: (row) => row.equipment_count ?? 0,
        },
        {
          key: "is_active",
          label: "Статус",
          render: (row) => (
            <span className={`badge ${row.is_active ? "badge-in_stock" : "badge-muted"}`}>
              {row.is_active ? "Активен" : "Неактивен"}
            </span>
          ),
        },
      ]}
      fields={[
        { name: "full_name", label: "ФИО", required: true, full: true },
        { name: "position", label: "Должность" },
        { name: "department", label: "Подразделение" },
        { name: "email", label: "E-mail", type: "email" },
        { name: "phone", label: "Телефон" },
        {
          name: "location",
          label: "Рабочее помещение",
          type: "select",
          optionsEndpoint: "/locations/",
        },
        {
          name: "is_active",
          label: "Активен",
          type: "checkbox",
          checkboxLabel: "Сотрудник работает",
          defaultValue: true,
        },
      ]}
    />
  );
}
