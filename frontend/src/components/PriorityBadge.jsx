export default function PriorityBadge({ priority }) {
  return <span className={`pill pill-priority-${priority}`}>{priority}</span>;
}
