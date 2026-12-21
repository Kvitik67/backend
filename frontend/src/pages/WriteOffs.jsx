import { useEffect, useState } from "react";

import api, { errorText } from "../api";
import { useAuth } from "../auth";
import DataTable from "../components/DataTable";
import Icon from "../components/Icon";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import { useToast } from "../components/Toast";
import { useOptions } from "../hooks/useOptions";
import { formatDate, todayISO } from "../utils";

const PAGE_SIZE = 20;

export default function WriteOffs() {
  const { canEdit } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ equipment: "", reason: "", act_number: "", written_off_at: todayISO() });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const { options: equipmentOptions } = useOptions(
    "/equipment/",
    (row) => `${row.inventory_number} — ${row.name} (${row.status_display})`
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
    api
      .get("/write-offs/", { params })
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
  }, [page, query, refresh]);

  const createWriteOff = async (event) => {
    event.preventDefault();
    if (!form.equipment) {
      setFormError("Выберите оборудование.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await api.post("/write-offs/", {
        equipment: Number(form.equipment),
        reason: form.reason,
        act_number: form.act_number,
        written_off_at: form.written_off_at || todayISO(),
      });
      toast.success("Оборудование списано");
      setFormOpen(false);
      setRefresh((value) => value + 1);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <h2>Списания</h2>
          <p>Акты вывода техники из эксплуатации с указанием причин</p>
        </div>
        {canEdit && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setForm({ equipment: "", reason: "", act_number: "", written_off_at: todayISO() });
              setFormError("");
              setFormOpen(true);
            }}
          >
            <Icon name="plus" size={16} /> Списать оборудование
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={16} />
            <input
              className="input search-input"
              placeholder="Инвентарный номер, номер акта, причина…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <DataTable
          loading={loading}
          rows={items}
          empty="Списаний пока нет"
          columns={[
            { key: "written_off_at", label: "Дата", render: (row) => formatDate(row.written_off_at) },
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
            { key: "act_number", label: "Акт", render: (row) => row.act_number || "—" },
            { key: "reason", label: "Причина" },
            { key: "created_by_name", label: "Оформил", render: (row) => row.created_by_name || "—" },
          ]}
        />
        <Pagination page={page} totalPages={Math.ceil(count / PAGE_SIZE)} count={count} onChange={setPage} />
      </div>

      {formOpen && (
        <Modal
          title="Списание оборудования"
          subtitle="Оборудование будет переведено в статус «Списано»"
          onClose={() => !saving && setFormOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setFormOpen(false)} disabled={saving}>
                Отмена
              </button>
              <button type="submit" form="writeoff-form" className="btn btn-danger" disabled={saving}>
                {saving ? "Сохранение…" : "Списать"}
              </button>
            </>
          }
        >
          <form id="writeoff-form" className="form-stack" onSubmit={createWriteOff}>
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
                Причина списания<span className="req">*</span>
              </span>
              <textarea
                className="textarea"
                rows={3}
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Номер акта</span>
              <input
                className="input"
                value={form.act_number}
                onChange={(e) => setForm({ ...form, act_number: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Дата списания</span>
              <input
                className="input"
                type="date"
                value={form.written_off_at}
                onChange={(e) => setForm({ ...form, written_off_at: e.target.value })}
              />
            </label>
          </form>
        </Modal>
      )}
    </section>
  );
}
