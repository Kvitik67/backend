import Icon from "./Icon";

export default function Pagination({ page, totalPages, count, onChange }) {
  if (!count) return null;
  return (
    <div className="pagination">
      <span className="pagination-info">
        Страница {page} из {totalPages || 1} · всего {count}
      </span>
      <div className="pagination-actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <Icon name="chevronLeft" size={16} /> Назад
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={page >= (totalPages || 1)}
          onClick={() => onChange(page + 1)}
        >
          Вперёд <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </div>
  );
}
