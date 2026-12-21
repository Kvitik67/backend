import CrudPage from "../components/CrudPage";
import { useAuth } from "../auth";

const CATEGORIES = [
  { value: "computer", label: "Компьютеры" },
  { value: "laptop", label: "Ноутбуки" },
  { value: "monitor", label: "Мониторы" },
  { value: "peripheral", label: "Периферия" },
  { value: "network", label: "Сетевое оборудование" },
  { value: "other", label: "Прочее" },
];

export default function Types() {
  const { canEdit } = useAuth();
  return (
    <CrudPage
      title="Типы оборудования"
      subtitle="Справочник категорий техники для классификации и отчётности"
      endpoint="/equipment-types/"
      canEdit={canEdit}
      createLabel="Новый тип"
      searchPlaceholder="Поиск по названию…"
      emptyText="Типы оборудования ещё не добавлены"
      filters={[{ name: "category", label: "Все категории", options: CATEGORIES }]}
      columns={[
        { key: "name", label: "Название" },
        { key: "category_display", label: "Категория" },
        {
          key: "equipment_count",
          label: "Единиц техники",
          align: "right",
          render: (row) => row.equipment_count ?? 0,
        },
        {
          key: "description",
          label: "Описание",
          render: (row) => row.description || "—",
        },
      ]}
      fields={[
        { name: "name", label: "Название", required: true, full: true },
        {
          name: "category",
          label: "Категория",
          type: "select",
          options: CATEGORIES,
          required: true,
        },
        { name: "description", label: "Описание", type: "textarea" },
      ]}
    />
  );
}
