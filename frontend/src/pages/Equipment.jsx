import { useEffect, useState } from "react";

import api, { errorText } from "../api";
import { useAuth } from "../auth";
import ConfirmModal from "../components/ConfirmModal";
import DataTable from "../components/DataTable";
import Icon from "../components/Icon";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../components/Toast";
import { useOptions } from "../hooks/useOptions";
import {
  STATUS_LABELS,
  formatDate,
  formatDateTime,
  formatMoney,
  todayISO,
} from "../utils";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));

const EMPTY_EQUIPMENT = {
  inventory_number: "",
  name: "",
  type: "",
  manufacturer: "",
  model_name: "",
  serial_number: "",
  status: "in_stock",
  purchase_date: "",
  price: "",
  warranty_until: "",
  location: "",
  employee: "",
  notes: "",
};

function localDateTimeValue(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export default function Equipment() {
  const { canEdit } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [typeId, setTypeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [detail, setDetail] = useState(null);
  const [history, setHistory] = useState(null);

  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [action, setAction] = useState(null);
  const [actionForm, setActionForm] = useState({});
  const [actionError, setActionError] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const { options: types } = useOptions("/equipment-types/");
  const { options: locations } = useOptions("/locations/");
  const { options: employees } = useOptions(
    "/employees/",
    (row) => `${row.full_name}${row.department ? ` — ${row.department}` : ""}`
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
    if (typeId) params.type = typeId;
    api
      .get("/equipment/", { params })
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
  }, [page, query, status, typeId, refresh]);

  const loadHistory = (item) => {
    setHistory(null);
    api
      .get(`/equipment/${item.id}/history/`)
      .then(({ data }) => setHistory(data))
      .catch(() => setHistory({ movements: [], repairs: [], write_off: null }));
  };

  const openDetail = (item) => {
    setDetail(item);
    loadHistory(item);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_EQUIPMENT });
    setFormError("");
  };

  const openEdit = (item) => {
    setDetail(null);
    setEditing(item);
    setForm({
      inventory_number: item.inventory_number,
      name: item.name,
      type: item.type,
      manufacturer: item.manufacturer || "",
      model_name: item.model_name || "",
      serial_number: item.serial_number || "",
      status: item.status,
      purchase_date: item.purchase_date || "",
      price: item.price ?? "",
      warranty_until: item.warranty_until || "",
      location: item.location ?? "",
      employee: item.employee ?? "",
      notes: item.notes || "",
    });
    setFormError("");
  };

  const saveEquipment = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      type: form.type ? Number(form.type) : null,
      location: form.location ? Number(form.location) : null,
      employee: form.employee ? Number(form.employee) : null,
      price: form.price === "" ? null : Number(form.price),
      purchase_date: form.purchase_date || null,
      warranty_until: form.warranty_until || null,
    };
    if (editing) delete payload.status;
    setSaving(true);
    setFormError("");
    try {
      if (editing) await api.patch(`/equipment/${editing.id}/`, payload);
      else await api.post("/equipment/", payload);
      toast.success(editing ? "Карточка обновлена" : "Оборудование добавлено");
      setForm(null);
      setEditing(null);
      setRefresh((value) => value + 1);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const removeEquipment = async () => {
    setDeleteBusy(true);
    try {
      await api.delete(`/equipment/${deleting.id}/`);
      toast.success("Оборудование удалено");
      setDeleting(null);
      setDetail(null);
      setRefresh((value) => value + 1);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  const openAction = (kind, item) => {
    setDetail(null);
    setAction({ kind, equipment: item });
    setActionError("");
    if (kind === "movement") {
      setActionForm({
        movement_type: item.status === "in_use" ? "return" : "issue",
        employee: item.employee ?? "",
        location: item.location ?? "",
        moved_at: localDateTimeValue(),
        comment: "",
      });
    } else if (kind === "repair") {
      setActionForm({
        problem: "",
        contractor: "",
        started_at: todayISO(),
        cost: "",
      });
    } else {
      setActionForm({
        written_off_at: todayISO(),
        act_number: "",
        reason: "",
      });
    }
  };

  const closeAction = () => {
    if (actionBusy) return;
    setAction(null);
    setActionForm({});
    setActionError("");
  };

  const submitAction = async (event) => {
    event.preventDefault();
    const equipmentId = action.equipment.id;
    setActionBusy(true);
    setActionError("");
    try {
      if (action.kind === "movement") {
        const isReturn = actionForm.movement_type === "return";
        if (actionForm.movement_type === "issue" && !actionForm.employee) {
          throw new Error("Для выдачи выберите сотрудника.");
        }
        if (
          actionForm.movement_type === "transfer" &&
          !actionForm.location &&
          !actionForm.employee
        ) {
          throw new Error("Для перемещения укажите помещение или сотрудника.");
        }
        await api.post("/movements/", {
          equipment: equipmentId,
          movement_type: actionForm.movement_type,
          employee: isReturn || !actionForm.employee ? null : Number(actionForm.employee),
          location: actionForm.location ? Number(actionForm.location) : null,
          moved_at: actionForm.moved_at
            ? new Date(actionForm.moved_at).toISOString()
            : new Date().toISOString(),
          comment: actionForm.comment,
        });
      } else if (action.kind === "repair") {
        await api.post("/repairs/", {
          equipment: equipmentId,
          status: "in_progress",
          started_at: actionForm.started_at || todayISO(),
          problem: actionForm.problem,
          contractor: actionForm.contractor,
          cost: actionForm.cost === "" ? null : Number(actionForm.cost),
        });
      } else {
        await api.post("/write-offs/", {
          equipment: equipmentId,
          written_off_at: actionForm.written_off_at || todayISO(),
          act_number: actionForm.act_number,
          reason: actionForm.reason,
        });
      }
      toast.success("Операция выполнена");
      setAction(null);
      setRefresh((value) => value + 1);
    } catch (err) {
      setActionError(err.message && !err.response ? err.message : errorText(err));
    } finally {
      setActionBusy(false);
    }
  };

  const columns = [
    {
      key: "inventory_number",
      label: "Инв. №",
      render: (row) => <span className="mono">{row.inventory_number}</span>,
    },
    {
      key: "name",
      label: "Наименование",
      render: (row) => (
        <div className="cell-main">
          <strong>{row.name}</strong>
          <small>{[row.manufacturer, row.model_name].filter(Boolean).join(" · ") || "—"}</small>
        </div>
      ),
    },
    { key: "type_name", label: "Тип" },
    {
      key: "status",
      label: "Статус",
      render: (row) => <StatusBadge status={row.status} label={row.status_display} />,
    },
    {
      key: "employee_name",
      label: "Ответственный",
      render: (row) => row.employee_name || <span className="muted">—</span>,
    },
    {
      key: "location_name",
      label: "Помещение",
      render: (row) => row.location_name || <span className="muted">—</span>,
    },
    {
      key: "price",
      label: "Стоимость",
      align: "right",
      render: (row) => formatMoney(row.price),
    },
    {
      key: "__actions",
      label: "",
      align: "right",
      render: (row) => (
        <div className="row-actions" onClick={(event) => event.stopPropagation()}>
          {canEdit && (
            <button
              type="button"
              className="btn-icon"
              title="Редактировать"
              onClick={() => openEdit(row)}
            >
              <Icon name="edit" size={16} />
            </button>
          )}
          <button
            type="button"
            className="btn-icon"
            title="Открыть карточку"
            onClick={() => openDetail(row)}
          >
            <Icon name="arrowRight" size={16} />
          </button>
        </div>
      ),
    },
  ];

  const pageCount = Math.ceil(count / PAGE_SIZE);
  const operationsDisabled = !canEdit || (detail && detail.status === "written_off");

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <h2>Оборудование</h2>
          <p>Реестр компьютерной техники, её статусы и ответственные лица</p>
        </div>
        <div className="section-head-actions">
          {canEdit && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Icon name="plus" size={16} /> Добавить технику
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={16} />
            <input
              className="input search-input"
              placeholder="Инвентарный номер, название, модель…"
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
            <option value="">Все статусы</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={typeId}
            onChange={(event) => {
              setTypeId(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Все типы</option>
            {types.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <DataTable
          columns={columns}
          rows={items}
          loading={loading}
          empty="Оборудование не найдено"
          onRowClick={openDetail}
        />
        <Pagination page={page} totalPages={pageCount} count={count} onChange={setPage} />
      </div>

      {/* Карточка оборудования */}
      {detail && (
        <Modal
          title={detail.name}
          subtitle={`${detail.inventory_number} · ${detail.type_name}`}
          wide
          onClose={() => setDetail(null)}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setDetail(null)}>
                Закрыть
              </button>
              {canEdit && (
                <>
                  <button type="button" className="btn btn-ghost" onClick={() => openEdit(detail)}>
                    <Icon name="edit" size={16} /> Изменить
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    onClick={() => setDeleting(detail)}
                  >
                    <Icon name="trash" size={16} /> Удалить
                  </button>
                </>
              )}
            </>
          }
        >
          <div className="detail-grid">
            <div>
              <span className="detail-label">Статус</span>
              <StatusBadge status={detail.status} label={detail.status_display} />
            </div>
            <div>
              <span className="detail-label">Тип</span>
              <span>{detail.type_name}</span>
            </div>
            <div>
              <span className="detail-label">Серийный номер</span>
              <span className="mono">{detail.serial_number || "—"}</span>
            </div>
            <div>
              <span className="detail-label">Производитель / модель</span>
              <span>{[detail.manufacturer, detail.model_name].filter(Boolean).join(" · ") || "—"}</span>
            </div>
            <div>
              <span className="detail-label">Ответственный</span>
              <span>{detail.employee_name || "—"}</span>
            </div>
            <div>
              <span className="detail-label">Помещение</span>
              <span>{detail.location_name || "—"}</span>
            </div>
            <div>
              <span className="detail-label">Стоимость</span>
              <span>{formatMoney(detail.price)}</span>
            </div>
            <div>
              <span className="detail-label">Дата покупки</span>
              <span>{formatDate(detail.purchase_date)}</span>
            </div>
            <div>
              <span className="detail-label">Гарантия до</span>
              <span>
                {formatDate(detail.warranty_until)}
                {detail.warranty_until && (
                  <span className={`badge ${detail.is_warranty_active ? "badge-in_stock" : "badge-muted"} badge-inline`}>
                    {detail.is_warranty_active ? "действует" : "истекла"}
                  </span>
                )}
              </span>
            </div>
            {detail.notes && (
              <div className="form-full">
                <span className="detail-label">Примечание</span>
                <span>{detail.notes}</span>
              </div>
            )}
          </div>

          <div className="detail-actions">
            {operationsDisabled ? (
              <p className="muted">
                {canEdit ? "Оборудование списано — операции недоступны." : "Недостаточно прав для операций."}
              </p>
            ) : (
              <>
                {detail.status === "in_stock" && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openAction("movement", detail)}>
                    <Icon name="movement" size={16} /> Выдать
                  </button>
                )}
                {detail.status === "in_use" && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAction("movement", detail)}>
                    <Icon name="movement" size={16} /> Вернуть
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    openAction("movement", detail);
                    setActionForm((prev) => ({ ...prev, movement_type: "transfer" }));
                  }}
                >
                  Переместить
                </button>
                {detail.status !== "under_repair" && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAction("repair", detail)}>
                    <Icon name="repair" size={16} /> В ремонт
                  </button>
                )}
                <button type="button" className="btn btn-danger-ghost btn-sm" onClick={() => openAction("writeoff", detail)}>
                  <Icon name="writeoff" size={16} /> Списать
                </button>
              </>
            )}
          </div>

          <div className="detail-history">
            <h3>История операций</h3>
            {!history && <p className="muted">Загрузка…</p>}
            {history && history.movements.length === 0 && history.repairs.length === 0 && !history.write_off && (
              <p className="muted">Операций по этому оборудованию ещё не было.</p>
            )}
            {history && history.movements.length > 0 && (
              <div className="timeline">
                {history.movements.map((movement) => (
                  <div key={`m-${movement.id}`} className="timeline-item">
                    <span className={`badge movement-${movement.movement_type}`}>
                      {movement.movement_type_display}
                    </span>
                    <div>
                      <strong>{formatDateTime(movement.moved_at)}</strong>
                      <small>
                        {[movement.employee_name, movement.location_name].filter(Boolean).join(" · ") || "—"}
                        {movement.comment ? ` · ${movement.comment}` : ""}
                      </small>
                    </div>
                  </div>
                ))}
                {history.repairs.map((repair) => (
                  <div key={`r-${repair.id}`} className="timeline-item">
                    <span className={`badge ${repair.status === "done" ? "badge-in_stock" : "badge-under_repair"}`}>
                      {repair.status_display}
                    </span>
                    <div>
                      <strong>
                        Ремонт {formatDate(repair.started_at)}
                        {repair.finished_at ? ` — ${formatDate(repair.finished_at)}` : ""}
                      </strong>
                      <small>
                        {repair.problem || "Без описания"}
                        {repair.contractor ? ` · ${repair.contractor}` : ""}
                        {repair.cost ? ` · ${formatMoney(repair.cost)}` : ""}
                      </small>
                    </div>
                  </div>
                ))}
                {history.write_off && (
                  <div className="timeline-item">
                    <span className="badge badge-written_off">Списано</span>
                    <div>
                      <strong>{formatDate(history.write_off.written_off_at)}</strong>
                      <small>
                        {history.write_off.reason}
                        {history.write_off.act_number ? ` · акт ${history.write_off.act_number}` : ""}
                      </small>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Форма оборудования */}
      {form && (
        <Modal
          title={editing ? "Редактирование оборудования" : "Новое оборудование"}
          subtitle={editing ? editing.inventory_number : "Заполните карточку техники"}
          wide
          onClose={() => !saving && setForm(null)}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setForm(null)} disabled={saving}>
                Отмена
              </button>
              <button type="submit" form="equipment-form" className="btn btn-primary" disabled={saving}>
                {saving ? "Сохранение…" : "Сохранить"}
              </button>
            </>
          }
        >
          <form id="equipment-form" className="form-grid" onSubmit={saveEquipment}>
            {formError && <div className="alert alert-error form-full">{formError}</div>}
            <label className="field">
              <span className="field-label">
                Инвентарный номер<span className="req">*</span>
              </span>
              <input
                className="input"
                value={form.inventory_number}
                onChange={(e) => setForm({ ...form, inventory_number: e.target.value })}
                required
                placeholder="INV-0015"
              />
            </label>
            <label className="field">
              <span className="field-label">
                Наименование<span className="req">*</span>
              </span>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                placeholder="Ноутбук офисный"
              />
            </label>
            <label className="field">
              <span className="field-label">
                Тип<span className="req">*</span>
              </span>
              <select
                className="select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                required
              >
                <option value="">— не выбрано —</option>
                {types.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Производитель</span>
              <input
                className="input"
                value={form.manufacturer}
                onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Модель</span>
              <input
                className="input"
                value={form.model_name}
                onChange={(e) => setForm({ ...form, model_name: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Серийный номер</span>
              <input
                className="input"
                value={form.serial_number}
                onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
              />
            </label>
            {!editing && (
              <label className="field">
                <span className="field-label">Статус</span>
                <select
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="field">
              <span className="field-label">Стоимость, ₽</span>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Дата покупки</span>
              <input
                className="input"
                type="date"
                value={form.purchase_date}
                onChange={(e) => setForm({ ...form, purchase_date: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Гарантия до</span>
              <input
                className="input"
                type="date"
                value={form.warranty_until}
                onChange={(e) => setForm({ ...form, warranty_until: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Помещение</span>
              <select
                className="select"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              >
                <option value="">— не выбрано —</option>
                {locations.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Ответственный сотрудник</span>
              <select
                className="select"
                value={form.employee}
                onChange={(e) => setForm({ ...form, employee: e.target.value })}
              >
                <option value="">— не назначен —</option>
                {employees.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field form-full">
              <span className="field-label">Примечание</span>
              <textarea
                className="textarea"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          </form>
        </Modal>
      )}

      {/* Операции */}
      {action && (
        <Modal
          title={
            action.kind === "movement"
              ? "Оформление операции"
              : action.kind === "repair"
                ? "Передача в ремонт"
                : "Списание оборудования"
          }
          subtitle={`${action.equipment.inventory_number} · ${action.equipment.name}`}
          onClose={closeAction}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={closeAction} disabled={actionBusy}>
                Отмена
              </button>
              <button type="submit" form="action-form" className="btn btn-primary" disabled={actionBusy}>
                {actionBusy ? "Сохранение…" : "Подтвердить"}
              </button>
            </>
          }
        >
          <form id="action-form" className="form-stack" onSubmit={submitAction}>
            {actionError && <div className="alert alert-error">{actionError}</div>}

            {action.kind === "movement" && (
              <>
                <label className="field">
                  <span className="field-label">Тип операции</span>
                  <select
                    className="select"
                    value={actionForm.movement_type}
                    onChange={(e) => setActionForm({ ...actionForm, movement_type: e.target.value })}
                  >
                    <option value="issue">Выдача сотруднику</option>
                    <option value="return">Возврат на склад</option>
                    <option value="transfer">Перемещение</option>
                  </select>
                </label>
                {actionForm.movement_type !== "return" && (
                  <label className="field">
                    <span className="field-label">
                      Сотрудник
                      {actionForm.movement_type === "issue" && <span className="req">*</span>}
                    </span>
                    <select
                      className="select"
                      value={actionForm.employee}
                      onChange={(e) => setActionForm({ ...actionForm, employee: e.target.value })}
                    >
                      <option value="">— не выбран —</option>
                      {employees.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="field">
                  <span className="field-label">Помещение</span>
                  <select
                    className="select"
                    value={actionForm.location}
                    onChange={(e) => setActionForm({ ...actionForm, location: e.target.value })}
                  >
                    <option value="">— не выбрано —</option>
                    {locations.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Дата и время</span>
                  <input
                    className="input"
                    type="datetime-local"
                    value={actionForm.moved_at}
                    onChange={(e) => setActionForm({ ...actionForm, moved_at: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Комментарий</span>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={actionForm.comment}
                    onChange={(e) => setActionForm({ ...actionForm, comment: e.target.value })}
                  />
                </label>
              </>
            )}

            {action.kind === "repair" && (
              <>
                <label className="field">
                  <span className="field-label">
                    Неисправность<span className="req">*</span>
                  </span>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={actionForm.problem}
                    onChange={(e) => setActionForm({ ...actionForm, problem: e.target.value })}
                    required
                  />
                </label>
                <label className="field">
                  <span className="field-label">Сервисный центр</span>
                  <input
                    className="input"
                    value={actionForm.contractor}
                    onChange={(e) => setActionForm({ ...actionForm, contractor: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Дата начала</span>
                  <input
                    className="input"
                    type="date"
                    value={actionForm.started_at}
                    onChange={(e) => setActionForm({ ...actionForm, started_at: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Ориентировочная стоимость, ₽</span>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    step="0.01"
                    value={actionForm.cost}
                    onChange={(e) => setActionForm({ ...actionForm, cost: e.target.value })}
                  />
                </label>
              </>
            )}

            {action.kind === "writeoff" && (
              <>
                <label className="field">
                  <span className="field-label">
                    Причина списания<span className="req">*</span>
                  </span>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={actionForm.reason}
                    onChange={(e) => setActionForm({ ...actionForm, reason: e.target.value })}
                    required
                    placeholder="Физический износ, ремонт нецелесообразен…"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Номер акта</span>
                  <input
                    className="input"
                    value={actionForm.act_number}
                    onChange={(e) => setActionForm({ ...actionForm, act_number: e.target.value })}
                    placeholder="АКТ-2026/04"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Дата списания</span>
                  <input
                    className="input"
                    type="date"
                    value={actionForm.written_off_at}
                    onChange={(e) => setActionForm({ ...actionForm, written_off_at: e.target.value })}
                  />
                </label>
              </>
            )}
          </form>
        </Modal>
      )}

      {deleting && (
        <ConfirmModal
          text={`Удалить оборудование «${deleting.inventory_number} — ${deleting.name}»? Вместе с карточкой удалится история операций.`}
          busy={deleteBusy}
          onCancel={() => setDeleting(null)}
          onConfirm={removeEquipment}
        />
      )}
    </section>
  );
}
