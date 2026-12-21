import { useEffect, useState } from "react";

import api, { errorText } from "../api";
import { useAuth } from "../auth";
import ConfirmModal from "../components/ConfirmModal";
import DataTable from "../components/DataTable";
import Icon from "../components/Icon";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import { useToast } from "../components/Toast";
import { useOptions } from "../hooks/useOptions";
import { formatDate, formatMoney, todayISO } from "../utils";

const PAGE_SIZE = 20;

export default function Repairs() {
  const { canEdit } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ equipment: "", problem: "", contractor: "", started_at: todayISO(), cost: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [finishing, setFinishing] = useState(null);
  const [finishForm, setFinishForm] = useState({ finished_at: todayISO(), cost: "" });
  const [finishError, setFinishError] = useState("");
  const [finishBusy, setFinishBusy] = useState(false);

  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const { options: equipmentOptions } = useOptions(
    "/equipment/",
    (row) => `${row.inventory_number} — ${row.name}`
  );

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
    if (status) params.status = status;
    api
      .get("/repairs/", { params })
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
  }, [page, query, status, refresh]);

  const createRepair = async (event) => {
    event.preventDefault();
    if (!form.equipment) {
      setFormError("Выберите оборудование.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await api.post("/repairs/", {
        equipment: Number(form.equipment),
        status: "in_progress",
        started_at: form.started_at || todayISO(),
        problem: form.problem,
        contractor: form.contractor,
        cost: form.cost === "" ? null : Number(form.cost),
      });
      toast.success("Оборудование отправлено в ремонт");
      setFormOpen(false);
      setRefresh((value) => value + 1);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const finishRepair = async (event) => {
    event.preventDefault();
    setFinishBusy(true);
    setFinishError("");
    try {
      await api.patch(`/repairs/${finishing.id}/`, {
        status: "done",
        finished_at: finishForm.finished_at || todayISO(),
        cost: finishForm.cost === "" ? null : Number(finishForm.cost),
      });
      toast.success("Ремонт завершён");
      setFinishing(null);
      setRefresh((value) => value + 1);
    } catch (err) {
      setFinishError(errorText(err));
    } finally {
      setFinishBusy(false);
    }
  };

  const deleteRepair = async () => {
    setDeleteBusy(true);
    try {
      await api.delete(`/repairs/${deleting.id}/`);
      toast.success("Запись о ремонте удалена");
      setDeleting(null);
      setRefresh((value) => value + 1);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  const openFinish = (repair) => {
    setFinishing(repair);
    setFinishForm({ finished_at: todayISO(), cost: repair.cost ?? "" });
    setFinishError("");
  };

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <h2>Ремонты</h2>
          <p>Учёт неисправностей, сервисного обслуживания и затрат на восстановление</p>
        </div>
        {canEdit && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setForm({ equipment: "", problem: "", contractor: "", started_at: todayISO(), cost: "" });
              setFormError("");
              setFormOpen(true);
            }}
          >
            <Icon name="plus" size={16} /> Новый ремонт
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={16} />
            <input
              className="input search-input"
              placeholder="Техника, неисправность, сервис…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            className="select"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Все ремонты</option>
            <option value="in_progress">В работе</option>
            <option value="done">Завершённые</option>
          </select>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <DataTable
          loading={loading}
          rows={items}
          empty="Ремонтов не найдено"
          columns={[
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
              key: "status",
              label: "Статус",
              render: (row) => (
                <span className={`badge ${row.status === "done" ? "badge-in_stock" : "badge-under_repair"}`}>
                  {row.status_display}
                </span>
              ),
            },
            {
              key: "started_at",
              label: "Период",
              render: (row) => (
                <div className="cell-main">
                  <span>{formatDate(row.started_at)}</span>
                  <small>{row.finished_at ? `завершён ${formatDate(row.finished_at)}` : "в работе"}</small>
                </div>
              ),
            },
            { key: "problem", label: "Неисправность", render: (row) => row.problem || "—" },
            { key: "contractor", label: "Сервис", render: (row) => row.contractor || "—" },
            { key: "cost", label: "Стоимость", align: "right", render: (row) => formatMoney(row.cost) },
            {
              key: "__actions",
              label: "",
              align: "right",
              render: (row) =>
                canEdit ? (
                  <div className="row-actions" onClick={(event) => event.stopPropagation()}>
                    {row.status === "in_progress" && (
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => openFinish(row)}>
                        Завершить
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-icon danger"
                      title="Удалить"
                      onClick={() => setDeleting(row)}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                ) : null,
            },
          ]}
        />
        <Pagination page={page} totalPages={Math.ceil(count / PAGE_SIZE)} count={count} onChange={setPage} />
      </div>

      {formOpen && (
        <Modal
          title="Новый ремонт"
          subtitle="Оборудование будет переведено в статус «В ремонте»"
          onClose={() => !saving && setFormOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setFormOpen(false)} disabled={saving}>
                Отмена
              </button>
              <button type="submit" form="repair-form" className="btn btn-primary" disabled={saving}>
                {saving ? "Сохранение…" : "Отправить в ремонт"}
              </button>
            </>
          }
        >
          <form id="repair-form" className="form-stack" onSubmit={createRepair}>
            {formError && <div className="alert alert-error">{formError}</div>}
            <label className="field">
              <span className="field-label">
                Оборудование<span className="req">*</span>
              </span>
              <select
                className="select"
                value={form.equipment}
                onChange={(e) => setForm({ ...form, equipment: e.target.value })}
                required
              >
                <option value="">— выберите технику —</option>
                {equipmentOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">
                Неисправность<span className="req">*</span>
              </span>
              <textarea
                className="textarea"
                rows={3}
                value={form.problem}
                onChange={(e) => setForm({ ...form, problem: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Сервисный центр</span>
              <input
                className="input"
                value={form.contractor}
                onChange={(e) => setForm({ ...form, contractor: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Дата начала</span>
              <input
                className="input"
                type="date"
                value={form.started_at}
                onChange={(e) => setForm({ ...form, started_at: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Стоимость, ₽</span>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
              />
            </label>
          </form>
        </Modal>
      )}

      {finishing && (
        <Modal
          title="Завершение ремонта"
          subtitle={`${finishing.inventory_number} · ${finishing.equipment_name}`}
          onClose={() => !finishBusy && setFinishing(null)}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setFinishing(null)} disabled={finishBusy}>
                Отмена
              </button>
              <button type="submit" form="finish-form" className="btn btn-primary" disabled={finishBusy}>
                {finishBusy ? "Сохранение…" : "Завершить ремонт"}
              </button>
            </>
          }
        >
          <form id="finish-form" className="form-stack" onSubmit={finishRepair}>
            {finishError && <div className="alert alert-error">{finishError}</div>}
            <label className="field">
              <span className="field-label">Дата окончания</span>
              <input
                className="input"
                type="date"
                value={finishForm.finished_at}
                onChange={(e) => setFinishForm({ ...finishForm, finished_at: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Стоимость ремонта, ₽</span>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={finishForm.cost}
                onChange={(e) => setFinishForm({ ...finishForm, cost: e.target.value })}
              />
            </label>
          </form>
        </Modal>
      )}

      {deleting && (
        <ConfirmModal
          text={`Удалить запись о ремонте «${deleting.inventory_number}»? Статус оборудования пересчитан не будет.`}
          busy={deleteBusy}
          onCancel={() => setDeleting(null)}
          onConfirm={deleteRepair}
        />
      )}
    </section>
  );
}
