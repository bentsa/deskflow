import TicketCard from './TicketCard';

export default function TicketList({
  tickets,
  loading,
  isAdmin,
  onStatusChange,
  onAssignChange,
  assignableUsers,
  emptyLabel,
}) {
  if (loading) {
    return <div className="loading-state">Loading tickets…</div>;
  }

  if (!tickets.length) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">— —</div>
        <p>{emptyLabel || 'No tickets yet.'}</p>
      </div>
    );
  }

  return (
    <div className="ticket-list">
      {tickets.map((ticket) => (
        <TicketCard
          key={ticket._id}
          ticket={ticket}
          isAdmin={isAdmin}
          onStatusChange={onStatusChange}
          onAssignChange={onAssignChange}
          assignableUsers={assignableUsers}
        />
      ))}
    </div>
  );
}
