import React, { useEffect, useState } from 'react';
import * as taskService from '../services/taskService.js';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/format.js';

export default function Analytics() {
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    taskService
      .listTasks()
      .then((d) => setTasks(d.tasks))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="error-banner">{error}</div>;
  if (!tasks) return <p className="muted">Loading…</p>;

  const count = (key, value) => tasks.filter((t) => t[key] === value).length;
  const max = Math.max(tasks.length, 1);

  const Bars = ({ title, options, field }) => (
    <div className="card">
      <h3>{title}</h3>
      {options.map((o) => (
        <div className="bar-row" key={o.value}>
          <span className="bar-label">{o.label}</span>
          <div className="bar-track">
            <div className={`bar-fill fill-${o.value}`} style={{ width: `${(count(field, o.value) / max) * 100}%` }} />
          </div>
          <span className="bar-count">{count(field, o.value)}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>Analytics</h1>
      </div>
      <p className="muted">Total tasks: {tasks.length}</p>
      <div className="analytics-grid">
        <Bars title="By status" options={STATUS_OPTIONS} field="status" />
        <Bars title="By priority" options={PRIORITY_OPTIONS} field="priority" />
      </div>
    </div>
  );
}
