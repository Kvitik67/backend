import { useEffect, useState } from "react";

import api, { errorText } from "../api";
import DataTable from "../components/DataTable";
import Icon from "../components/Icon";
import Pagination from "../components/Pagination";
import { MOVEMENT_LABELS, formatDateTime } from "../utils";

const PAGE_SIZE = 20;
const TYPE_OPTIONS = Object.entries(MOVEMENT_LABELS).map(([value, label]) => ({ value, label }));

export default function Movements() {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = { page, page_size: PAGE_SIZE };
    if (query) params.search = query;
    if (type) params.movement_type = type;
    api
      .get("/movements/", { params })
      .then(({ data }) => {
        if (!active) return;
        setItems(data.results || data);
        setCount(data.count ?? 0);
      })
      .catch((err) => active && setError(errorText(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, query, type]);

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <h2>Журнал перемещений</h2>
          <p>Все выдачи, возвраты и перемещения техники фиксируются автоматически</p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={16} />
            <input
              className="input search-input"
              placeholder="Инвентарный номер, техника, комментарий…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            className="select"
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Все операции</option>
            {TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <DataTable
          loading={loading}
          rows={items}
          empty="Операций не найдено"
          columns={[
            { key: "moved_at", label: "Дата", render: (row) => formatDateTime(row.moved_at) },
            {
              key: "equipment_name",
              label: "Оборудование",
              render: (row) => (
                <div className="cell-main">
                  <strong>{row.equipment_name}</strong>
                  <small className="mono">{row.inventory_number}</small>
                </div>
              ),
            },
            {
              key: "movement_type",
              label: "Операция",
              render: (row) => (
                <span className={`badge movement-${row.movement_type}`}>
                  {row.movement_type_display}
                </span>
              ),
            },
            { key: "employee_name", label: "Сотрудник", render: (row) => row.employee_name || "—" },
            { key: "location_name", label: "Помещение", render: (row) => row.location_name || "—" },
            { key: "comment", label: "Комментарий", render: (row) => row.comment || "—" },
            { key: "created_by_name", label: "Оформил", render: (row) => row.created_by_name || "—" },
          ]}
        />
        <Pagination page={page} totalPages={Math.ceil(count / PAGE_SIZE)} count={count} onChange={setPage} />
      </div>
    </section>
  );
}
