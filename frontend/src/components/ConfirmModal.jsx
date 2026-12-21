import Modal from "./Modal";

export default function ConfirmModal({ title, text, confirmLabel = "Удалить", onCancel, onConfirm, busy }) {
  return (
    <Modal
      title={title || "Подтвердите действие"}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Отмена
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Удаление…" : confirmLabel}
          </button>
        </>
      }
    >
      <p className="confirm-text">{text}</p>
    </Modal>
  );
}
