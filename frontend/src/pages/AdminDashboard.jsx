import { useEffect, useState, useCallback } from 'react';
import TicketList from '../components/TicketList';
import {
  fetchTickets,
  updateTicketStatus,
  assignTicket,
  fetchAssignableUsers,
} from '../api/tickets';

const PAGE_SIZE = 10;

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [assignableUsers, setAssignableUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadTickets = useCallback(async (targetPage) => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchTickets(targetPage, PAGE_SIZE);
      setTickets(data.tickets);
      setPage(data.page);
      setTotalPages(data.totalPages);
      setTotalCount(data.totalCount);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Could not load tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets(1);
    fetchAssignableUsers()
      .then(setAssignableUsers)
      .catch(() => setAssignableUsers([]));
  }, [loadTickets]);

  const handleStatusChange = async (id, status) => {
    const previous = tickets;
    setTickets((prev) => prev.map((t) => (t._id === id ? { ...t, status } : t)));
    try {
      await updateTicketStatus(id, status);
    } catch (err) {
      setTickets(previous);
      setLoadError(err.response?.data?.message || 'Could not update ticket status.');
    }
  };

  const handleAssignChange = async (id, assignedTo) => {
    const previous = tickets;
    const assignee = assignableUsers.find((u) => u._id === assignedTo) || null;
    setTickets((prev) => prev.map((t) => (t._id === id ? { ...t, assignedTo: assignee } : t)));
    try {
      await assignTicket(id, assignedTo || null);
    } catch (err) {
      setTickets(previous);
      setLoadError(err.response?.data?.message || 'Could not update assignment.');
    }
  };

  const openCount = tickets.filter((t) => t.status === 'Open').length;

  return (
    <div className="page">
      <div className="page-header">
        <h1>All company tickets</h1>
        <p>
          {totalCount} total · {openCount} awaiting action on this page
        </p>
      </div>

      {loadError && <div className="banner-error">{loadError}</div>}

      <TicketList
        tickets={tickets}
        loading={loading}
        isAdmin
        onStatusChange={handleStatusChange}
        onAssignChange={handleAssignChange}
        assignableUsers={assignableUsers}
        emptyLabel="No tickets have been submitted yet."
      />

      {!loading && totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary"
            disabled={page <= 1}
            onClick={() => loadTickets(page - 1)}
          >
            Previous
          </button>
          <span className="pagination__label">
            Page {page} of {totalPages}
          </span>
          <button
            className="btn btn-secondary"
            disabled={page >= totalPages}
            onClick={() => loadTickets(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
