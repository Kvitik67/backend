import { useEffect, useMemo, useState } from "react";

import api, { errorText } from "../api";
import ConfirmModal from "./ConfirmModal";
import DataTable from "./DataTable";
import Icon from "./Icon";
import Modal from "./Modal";
import Pagination from "./Pagination";
import { useToast } from "./Toast";

function emptyForm(fields, defaults = {}) {
  const values = { ...defaults };
  fields.forEach((field) => {
    if (!(field.name in values)) {
      values[field.name] = field.type === "checkbox" ? Boolean(field.defaultValue) : "";
    }
  });
  return values;
}

function labelFor(options, value) {
  const option = (options || []).find((item) => String(item.value) === String(value));
  return option ? option.label : value;
}

export default function CrudPage({
  title,
  subtitle,
  endpoint,
  columns,
  fields = [],
  defaults = {},
  searchPlaceholder = "Поиск…",
  filters = [],
  emptyText = "Записей нет",
  canEdit = true,
  createLabel = "Добавить",
  headerExtra = null,
  extraActions,
}) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [filterValues, setFilterValues] = useState(() =>
    Object.fromEntries(filters.map((filter) => [filter.name, filter.defaultValue || ""]))
  );
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const pageSize = 20;

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    fields
      .filter((field) => field.optionsEndpoint)
      .forEach((field) => {
        api
          .get(field.optionsEndpoint, { params: { page_size: 500 } })
          .then(({ data }) => {
            if (!active) return;
            const rows = data.results || data;
            setOptions((prev) => ({
              ...prev,
              [field.name]: rows.map((row) => ({
                value: row.id,
                label: field.optionLabel ? field.optionLabel(row) : row.name,
              })),
            }));
          })
          .catch(() => {});
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = () => {
    setLoading(true);
    setError("");
    const params = { page, search: query || undefined, page_size: pageSize };
    Object.entries(filterValues).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    api
      .get(endpoint, { params })
      .then(({ data }) => {
        const rows = data.results || data;
        setItems(rows);
        setCount(data.count ?? rows.length);
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, page, query, JSON.stringify(filterValues)]);

  const totalPages = Math.ceil(count / pageSize);
  const allOptions = useMemo(() => {
    const merged = {};
    fields.forEach((field) => {
      if (field.options) merged[field.name] = field.options;
      else if (options[field.name]) merged[field.name] = options[field.name];
    });
    return merged;
  }, [fields, options]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(fields, defaults));
    setFormError("");
  };

  const openEdit = (item) => {
    const values = {};
    fields.forEach((field) => {
      const value = item[field.name];
      values[field.name] =
        field.type === "checkbox"
          ? Boolean(value)
          : value === null || value === undefined
            ? ""
            : value;
    });
    setEditing(item);
    setForm(values);
    setFormError("");
  };

  const closeForm = () => {
    if (saving) return;
    setForm(null);
    setEditing(null);
    setFormError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {};
    fields.forEach((field) => {
      let value = form[field.name];
      if (field.type === "checkbox") {
        payload[field.name] = Boolean(value);
        return;
      }
      if (value === "" || value === undefined) {
        value = null;
      }
      if (value !== null) {
        if (field.type === "number") value = Number(value);
        if (field.optionsEndpoint) value = Number(value);
      }
      if (field.type === "password" && !value && editing) return;
      payload[field.name] = value;
    });

    setSaving(true);
    setFormError("");
    try {
      if (editing) await api.patch(`${endpoint}${editing.id}/`, payload);
      else await api.post(endpoint, payload);
      toast.success(editing ? "Изменения сохранены" : "Запись добавлена");
      setForm(null);
      setEditing(null);
      if (!editing && page !== 1) setPage(1);
      else load();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleteBusy(true);
    try {
      await api.delete(`${endpoint}${deleting.id}/`);
      toast.success("Запись удалена");
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(errorText(err));
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  const tableColumns = useMemo(() => {
    const base = [...columns];
    if (canEdit || extraActions) {
      base.push({
        key: "__actions",
        label: "",
        align: "right",
        render: (row) => (
          <div className="row-actions" onClick={(event) => event.stopPropagation()}>
            {extraActions && extraActions(row)}
            {canEdit && (
              <>
                <button
                  type="button"
                  className="btn-icon"
                  title="Редактировать"
                  onClick={() => openEdit(row)}
                >
                  <Icon name="edit" size={16} />
                </button>
                <button
                  type="button"
                  className="btn-icon danger"
                  title="Удалить"
                  onClick={() => setDeleting(row)}
                >
                  <Icon name="trash" size={16} />
                </button>
              </>
            )}
          </div>
        ),
      });
    }
    return base;
  }, [columns, canEdit, extraActions]);

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="section-head-actions">
          {headerExtra}
          {canEdit && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Icon name="plus" size={16} /> {createLabel}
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
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          {filters.map((filter) => (
            <select
              key={filter.name}
              className="select"
              value={filterValues[filter.name]}
              onChange={(event) => {
                setFilterValues({ ...filterValues, [filter.name]: event.target.value });
                setPage(1);
              }}
            >
              <option value="">{filter.label}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ))}
          {headerExtra === null && <span className="toolbar-spacer" />}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <DataTable
          columns={tableColumns}
          rows={items}
          loading={loading}
          empty={emptyText}
        />
        <Pagination page={page} totalPages={totalPages} count={count} onChange={setPage} />
      </div>

      {form && (
        <Modal
          title={editing ? `Редактирование: ${title}` : createLabel}
          subtitle={subtitle}
          onClose={closeForm}
          wide={fields.length > 6}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={closeForm} disabled={saving}>
                Отмена
              </button>
              <button type="submit" form="crud-form" className="btn btn-primary" disabled={saving}>
                {saving ? "Сохранение…" : "Сохранить"}
              </button>
            </>
          }
        >
          <form id="crud-form" className="form-grid" onSubmit={submit}>
            {formError && (
              <div className="alert alert-error form-full">{formError}</div>
            )}
            {fields.map((field) => (
              <label
                key={field.name}
                className={`field ${field.full || field.type === "textarea" ? "form-full" : ""} ${
                  field.type === "checkbox" ? "field-checkbox" : ""
                }`}
              >
                <span className="field-label">
                  {field.label}
                  {field.required && <span className="req">*</span>}
                </span>
                {field.type === "textarea" ? (
                  <textarea
                    className="textarea"
                    rows={3}
                    value={form[field.name] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    required={field.required}
                  />
                ) : field.type === "select" ? (
                  <select
                    className="select"
                    value={form[field.name] ?? ""}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    required={field.required}
                  >
                    <option value="">{field.placeholder || "— не выбрано —"}</option>
                    {(allOptions[field.name] || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === "checkbox" ? (
                  <span className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={Boolean(form[field.name])}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.checked })}
                    />
                    <span>{field.checkboxLabel || "Да"}</span>
                  </span>
                ) : (
                  <input
                    className="input"
                    type={field.type || "text"}
                    value={form[field.name] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    required={field.required || (field.requiredOnCreate && !editing)}
                    step={field.step}
                    min={field.min}
                  />
                )}
                {field.hint && <span className="field-hint">{field.hint}</span>}
              </label>
            ))}
          </form>
        </Modal>
      )}

      {deleting && (
        <ConfirmModal
          text={`Удалить запись «${deleting.full_name || deleting.name || deleting.username || deleting.inventory_number || deleting.id}»? Действие необратимо.`}
          busy={deleteBusy}
          onCancel={() => setDeleting(null)}
          onConfirm={remove}
        />
      )}
    </section>
  );
}
