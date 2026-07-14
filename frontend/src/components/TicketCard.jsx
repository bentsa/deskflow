import { useState } from 'react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved'];

export default function TicketCard({
  ticket,
  isAdmin,
  onStatusChange,
  onAssignChange,
  assignableUsers = [],
}) {
  const [updating, setUpdating] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const handleStatusSelect = async (e) => {
    const newStatus = e.target.value;
    setUpdating(true);
    await onStatusChange(ticket._id, newStatus);
    setUpdating(false);
  };

  const handleAssignSelect = async (e) => {
    const newAssignee = e.target.value || null;
    setAssigning(true);
    await onAssignChange(ticket._id, newAssignee);
    setAssigning(false);
  };

  const shortId = ticket._id.slice(-6).toUpperCase();
  const submittedBy = ticket.createdBy?.name || 'Unknown';
  const createdAt = new Date(ticket.createdAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="ticket-card" data-priority={ticket.priority}>
      <div className="ticket-card__main">
        <div className="ticket-card__id">#{shortId}</div>
        <div className="ticket-card__title">{ticket.title}</div>
        <div className="ticket-card__desc">{ticket.description}</div>
        <div className="ticket-card__meta">
          <span>{createdAt}</span>
          {isAdmin && <span>· submitted by {submittedBy}</span>}
        </div>
        <div className="ticket-card__assignee">
          {ticket.assignedTo ? `Assigned to ${ticket.assignedTo.name}` : 'Unassigned'}
        </div>
      </div>
      <div className="ticket-card__side">
        <PriorityBadge priority={ticket.priority} />
        {isAdmin ? (
          <select
            className="status-select"
            value={ticket.status}
            onChange={handleStatusSelect}
            disabled={updating}
            aria-label={`Update status for ticket ${shortId}`}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        ) : (
          <StatusBadge status={ticket.status} />
        )}
        {isAdmin && (
          <select
            className="assign-select"
            value={ticket.assignedTo?._id || ''}
            onChange={handleAssignSelect}
            disabled={assigning}
            aria-label={`Assign ticket ${shortId}`}
          >
            <option value="">Unassigned</option>
            {assignableUsers.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
