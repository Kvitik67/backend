import { STATUS_LABELS } from "../utils";

export default function StatusBadge({ status, label }) {
  return <span className={`badge badge-${status}`}>{label || STATUS_LABELS[status] || status}</span>;
}
