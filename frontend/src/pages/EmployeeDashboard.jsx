import { useEffect, useState, useCallback } from 'react';
import TicketForm from '../components/TicketForm';
import TicketList from '../components/TicketList';
import { fetchTickets, createTicket } from '../api/tickets';

const PAGE_SIZE = 10;

export default function EmployeeDashboard() {
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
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
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Could not load your tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets(1);
  }, [loadTickets]);

  const handleCreate = async (payload) => {
    await createTicket(payload);
    // Re-fetch page 1 so pagination/counts stay accurate rather than just
    // splicing the new ticket into local state.
    await loadTickets(1);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>My tickets</h1>
        <p>Submit a new request and track the status of your open issues.</p>
      </div>

      <TicketForm onSubmit={handleCreate} />

      {loadError && <div className="banner-error">{loadError}</div>}

      <TicketList
        tickets={tickets}
        loading={loading}
        isAdmin={false}
        emptyLabel="You haven't submitted any tickets yet."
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
