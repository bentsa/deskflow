export default function StatusBadge({ status }) {
  const key = status.replace(/\s/g, '');
  return <span className={`pill pill-status-${key}`}>{status}</span>;
}
