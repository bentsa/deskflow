import { useState } from 'react';

const initialState = { title: '', description: '', priority: 'Medium' };

export default function TicketForm({ onSubmit }) {
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.description.trim()) next.description = 'Description is required';
    return next;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setServerError('');
    try {
      await onSubmit(form);
      setForm(initialState);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not submit ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="ticket-form" onSubmit={handleSubmit} noValidate>
      <h2>Submit a new ticket</h2>

      {serverError && <div className="banner-error">{serverError}</div>}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          placeholder="e.g. Laptop won't boot"
          value={form.title}
          onChange={handleChange('title')}
        />
        {errors.title && <div className="field-error">{errors.title}</div>}
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            placeholder="What's happening? Steps to reproduce, error messages, etc."
            value={form.description}
            onChange={handleChange('description')}
          />
          {errors.description && <div className="field-error">{errors.description}</div>}
        </div>

        <div className="field">
          <label htmlFor="priority">Priority</label>
          <select id="priority" value={form.priority} onChange={handleChange('priority')}>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: 'auto' }}>
        {submitting ? 'Submitting…' : 'Submit ticket'}
      </button>
    </form>
  );
}
