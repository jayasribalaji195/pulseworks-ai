import React, { useState } from 'react';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/format.js';

const TITLE_ERROR = 'Title must be 3-120 characters';

// Shared by the create-task modal (SCR-04). Validates the title on blur and on submit.
export default function TaskForm({ onSubmit, onCancel, submitting, serverError }) {
  const [form, setForm] = useState({ title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' });
  const [titleError, setTitleError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validateTitle = () => {
    const len = form.title.trim().length;
    const ok = len >= 3 && len <= 120;
    setTitleError(ok ? '' : TITLE_ERROR);
    return ok;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateTitle()) return;
    onSubmit({ ...form, title: form.title.trim(), dueDate: form.dueDate || null });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>Title</span>
        <input
          type="text"
          value={form.title}
          onChange={set('title')}
          onBlur={validateTitle}
          className={titleError ? 'invalid' : ''}
          placeholder="e.g. Prepare Q4 report"
          autoFocus
        />
        {titleError && <small className="field-error">{titleError}</small>}
      </label>

      <label className="field">
        <span>Description</span>
        <textarea rows={4} value={form.description} onChange={set('description')} placeholder="Describe the scope…" />
      </label>

      <div className="meta-grid">
        <label className="field">
          <span>Status</span>
          <select value={form.status} onChange={set('status')}>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Priority</span>
          <select value={form.priority} onChange={set('priority')}>
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Due date (dd-mm-yyyy)</span>
          <input type="date" value={form.dueDate} onChange={set('dueDate')} />
        </label>
      </div>

      {serverError && <div className="error-banner">{serverError}</div>}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save task'}
        </button>
      </div>
    </form>
  );
}
