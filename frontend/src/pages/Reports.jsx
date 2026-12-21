import { useEffect, useState } from "react";

import api, { errorText } from "../api";
import Icon from "../components/Icon";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../components/Toast";
import { formatMoney } from "../utils";

export default function Reports() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/reports/")
      .then(({ data: payload }) => active && setData(payload))
      .catch((err) => active && setError(errorText(err)));
    return () => {
      active = false;
    };
  }, []);

  const downloadCsv = async () => {
    setDownloading(true);
    try {
      const response = await api.get("/reports/export.csv", { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `equipment-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Отчёт выгружен в CSV");
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setDownloading(false);
    }
  };

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) {
    return (
      <div className="page-loader">
        <span className="spinner" /> Формирование отчёта…
      </div>
    );
  }

  const maxTypeTotal = Math.max(1, ...data.by_type.map((row) => row.total));
  const maxLocationTotal = Math.max(1, ...data.by_location.map((row) => row.total));

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <h2>Отчёты</h2>
          <p>Сводные показатели по парку техники, помещениям и затратам</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={downloadCsv} disabled={downloading}>
          <Icon name="download" size={16} /> {downloading ? "Выгрузка…" : "Экспорт реестра (CSV)"}
        </button>
      </div>

      <div className="report-totals">
        <div className="report-tile">
          <span>Всего единиц техники</span>
          <strong>{data.totals.count}</strong>
        </div>
        <div className="report-tile">
          <span>Балансовая стоимость</span>
          <strong>{formatMoney(data.totals.price)}</strong>
        </div>
        <div className="report-tile">
          <span>Стоимость активной техники</span>
          <strong>{formatMoney(data.totals.active_price)}</strong>
        </div>
        <div className="report-tile">
          <span>Затраты на ремонт</span>
          <strong>{formatMoney(data.totals.repair_cost)}</strong>
        </div>
        <div className="report-tile">
          <span>Списано единиц</span>
          <strong>{data.totals.written_off}</strong>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>Распределение по статусам</h3>
            <p>Текущее состояние парка оборудования</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Статус</th>
                <th className="align-right">Количество</th>
                <th className="align-right">Стоимость</th>
              </tr>
            </thead>
            <tbody>
              {data.by_status.map((row) => (
                <tr key={row.status}>
                  <td>
                    <StatusBadge status={row.status} label={row.label} />
                  </td>
                  <td className="align-right">{row.count}</td>
                  <td className="align-right">{formatMoney(row.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="report-grid">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>По типам оборудования</h3>
              <p>Количество и стоимость по категориям</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Тип</th>
                  <th className="align-right">Всего</th>
                  <th className="align-right">В обороте</th>
                  <th className="align-right">Стоимость</th>
                </tr>
              </thead>
              <tbody>
                {data.by_type.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="cell-main">
                        <strong>{row.name}</strong>
                        <div className="mini-bar">
                          <span style={{ width: `${(row.total / maxTypeTotal) * 100}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="align-right">{row.total}</td>
                    <td className="align-right">{row.active}</td>
                    <td className="align-right">{formatMoney(row.total_price)}</td>
                  </tr>
                ))}
                {data.by_type.length === 0 && (
                  <tr>
                    <td colSpan={4} className="table-empty">
                      Нет данных
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>По помещениям</h3>
              <p>Где размещается техника</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Помещение</th>
                  <th className="align-right">Всего</th>
                  <th className="align-right">В обороте</th>
                  <th className="align-right">Стоимость</th>
                </tr>
              </thead>
              <tbody>
                {data.by_location.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="cell-main">
                        <strong>{row.name}</strong>
                        <small>
                          {[row.building, row.room && `каб. ${row.room}`].filter(Boolean).join(" · ") || "—"}
                        </small>
                        <div className="mini-bar">
                          <span style={{ width: `${(row.total / maxLocationTotal) * 100}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="align-right">{row.total}</td>
                    <td className="align-right">{row.active}</td>
                    <td className="align-right">{formatMoney(row.total_price)}</td>
                  </tr>
                ))}
                {data.by_location.length === 0 && (
                  <tr>
                    <td colSpan={4} className="table-empty">
                      Нет данных
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
