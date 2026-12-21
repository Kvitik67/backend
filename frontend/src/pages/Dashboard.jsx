import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api, { errorText } from "../api";
import Icon from "../components/Icon";
import StatusBadge from "../components/StatusBadge";
import { formatDateTime, formatMoney } from "../utils";

function StatCard({ icon, label, value, hint, tone = "indigo" }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <span className="stat-icon">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/stats/")
      .then(({ data }) => active && setStats(data))
      .catch((err) => active && setError(errorText(err)));
    return () => {
      active = false;
    };
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) {
    return (
      <div className="page-loader">
        <span className="spinner" /> Загрузка показателей…
      </div>
    );
  }

  const statusMap = Object.fromEntries(stats.by_status.map((item) => [item.status, item.count]));
  const maxType = Math.max(1, ...stats.by_type.map((item) => item.count));

  return (
    <div className="dashboard">
      <div className="stat-grid">
        <StatCard
          icon="equipment"
          label="Всего техники"
          value={stats.total_equipment}
          hint={`${stats.active_equipment} в обороте`}
        />
        <StatCard
          icon="check"
          label="В эксплуатации"
          value={statusMap.in_use || 0}
          hint="Закреплено за сотрудниками"
          tone="green"
        />
        <StatCard
          icon="building"
          label="На складе"
          value={statusMap.in_stock || 0}
          hint="Готово к выдаче"
          tone="blue"
        />
        <StatCard
          icon="repair"
          label="В ремонте"
          value={statusMap.under_repair || 0}
          hint="Обслуживается в сервисе"
          tone="amber"
        />
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Стоимость активов</h3>
              <p>Балансовая стоимость техники в обороте</p>
            </div>
            <span className="stat-icon tone-green">
              <Icon name="reports" size={20} />
            </span>
          </div>
          <div className="asset-value">{formatMoney(stats.total_price)}</div>
          <div className="asset-meta">
            <span>
              <strong>{stats.employees}</strong> сотрудников
            </span>
            <span>
              <strong>{stats.locations}</strong> помещений
            </span>
            <span>
              <strong>{stats.warranty_soon}</strong> на гарантии ≤ 30 дней
            </span>
          </div>
          <Link to="/reports" className="btn btn-ghost btn-sm asset-link">
            Перейти к отчётам <Icon name="arrowRight" size={16} />
          </Link>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>Статусы оборудования</h3>
              <p>Распределение по текущему состоянию</p>
            </div>
          </div>
          <div className="status-list">
            {stats.by_status.map((item) => {
              const percent = stats.total_equipment
                ? Math.round((item.count / stats.total_equipment) * 100)
                : 0;
              return (
                <div key={item.status} className="status-row">
                  <StatusBadge status={item.status} label={item.label} />
                  <div className="bar-track">
                    <div className={`bar-fill badge-${item.status}`} style={{ width: `${percent}%` }} />
                  </div>
                  <span className="status-count">{item.count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>Техника по типам</h3>
              <p>Топ категорий в обороте</p>
            </div>
          </div>
          <div className="type-bars">
            {stats.by_type.slice(0, 7).map((item) => (
              <div key={item.id} className="type-bar-row">
                <span className="type-bar-label">{item.name}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill bar-indigo"
                    style={{ width: `${(item.count / maxType) * 100}%` }}
                  />
                </div>
                <span className="status-count">{item.count}</span>
              </div>
            ))}
            {stats.by_type.length === 0 && <p className="muted">Пока нет данных</p>}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>Активные ремонты</h3>
              <p>Оборудование в сервисе</p>
            </div>
            <Link to="/repairs" className="link">
              Все ремонты
            </Link>
          </div>
          {stats.recent_repairs.length === 0 ? (
            <p className="muted">Оборудование в ремонте отсутствует.</p>
          ) : (
            <div className="repair-list">
              {stats.recent_repairs.map((repair) => (
                <div key={repair.id} className="repair-item">
                  <span className="stat-icon tone-amber">
                    <Icon name="repair" size={18} />
                  </span>
                  <div className="repair-info">
                    <strong>{repair.equipment_name}</strong>
                    <small>
                      {repair.inventory_number} · {repair.contractor || "Сервис не указан"}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>Последние операции</h3>
            <p>Выдачи, возвраты и перемещения техники</p>
          </div>
          <Link to="/movements" className="link">
            Журнал перемещений
          </Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Оборудование</th>
                <th>Операция</th>
                <th>Сотрудник</th>
                <th>Помещение</th>
                <th>Оформил</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_movements.length === 0 && (
                <tr>
                  <td colSpan={6} className="table-empty">
                    Операций пока не было
                  </td>
                </tr>
              )}
              {stats.recent_movements.map((movement) => (
                <tr key={movement.id}>
                  <td>{formatDateTime(movement.moved_at)}</td>
                  <td>
                    <div className="cell-main">
                      <strong>{movement.equipment_name}</strong>
                      <small>{movement.inventory_number}</small>
                    </div>
                  </td>
                  <td>
                    <span className={`badge movement-${movement.movement_type}`}>
                      {movement.movement_type_display}
                    </span>
                  </td>
                  <td>{movement.employee_name || "—"}</td>
                  <td>{movement.location_name || "—"}</td>
                  <td>{movement.created_by_name || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
