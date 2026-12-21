import { useAuth } from "../auth";
import CrudPage from "../components/CrudPage";

export default function Locations() {
  const { canEdit } = useAuth();
  return (
    <CrudPage
      title="Помещения"
      subtitle="Кабинеты, корпуса и склады, где размещается техника"
      endpoint="/locations/"
      canEdit={canEdit}
      createLabel="Новое помещение"
      searchPlaceholder="Поиск по названию, корпусу, кабинету…"
      emptyText="Помещения ещё не добавлены"
      columns={[
        { key: "name", label: "Название" },
        { key: "building", label: "Корпус", render: (row) => row.building || "—" },
        { key: "room", label: "Кабинет", render: (row) => row.room || "—" },
        {
          key: "equipment_count",
          label: "Единиц техники",
          align: "right",
          render: (row) => row.equipment_count ?? 0,
        },
        { key: "description", label: "Примечание", render: (row) => row.description || "—" },
      ]}
      fields={[
        { name: "name", label: "Название", required: true, full: true },
        { name: "building", label: "Корпус", placeholder: "Корпус А" },
        { name: "room", label: "Кабинет", placeholder: "101" },
        { name: "description", label: "Примечание", type: "textarea" },
      ]}
    />
  );
}
