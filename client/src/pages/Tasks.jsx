import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import TaskCard from '../components/TaskCard.jsx';
import Modal from '../components/Modal.jsx';
import TaskForm from '../components/TaskForm.jsx';
import * as taskService from '../services/taskService.js';
import { timeAgo } from '../utils/format.js';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To do' },
  { value: 'doing', label: 'Doing' },
  { value: 'done', label: 'Done' },
];

export default function Tasks() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const q = (params.get('q') || '').toLowerCase();
  const [tasks, setTasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    try {
      const [t, a] = await Promise.all([taskService.listTasks(), taskService.listActivity()]);
      setTasks(t.tasks);
      setActivity(a.activities);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Tab filtering happens client-side so switching tabs never reloads the page.
  const visible = useMemo(
    () =>
      tasks.filter(
        (t) => (tab === 'all' || t.status === tab) && (!q || t.title.toLowerCase().includes(q))
      ),
    [tasks, tab, q]
  );

  const handleCreate = async (payload) => {
    setSaving(true);
    setFormError('');
    try {
      await taskService.createTask(payload);
      setShowModal(false);
      await load();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tasks-layout">
      <section className="tasks-main">
        <div className="page-header">
          <h1>Tasks</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + New Task
          </button>
        </div>

        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={tab === t.value}
              className={tab === t.value ? 'tab active' : 'tab'}
              onClick={() => setTab(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}
        {loading ? (
          <p className="muted">Loading tasks…</p>
        ) : visible.length === 0 ? (
          <p className="muted">No tasks here yet.</p>
        ) : (
          <div className="task-grid">
            {visible.map((t) => (
              <TaskCard key={t._id} task={t} />
            ))}
          </div>
        )}
      </section>

      <aside className="activity-panel">
        <h3>Activity feed</h3>
        {activity.length === 0 ? (
          <p className="muted">No activity yet.</p>
        ) : (
          <ul className="activity-list">
            {activity.map((a) => (
              <li key={a._id} onClick={() => a.task && navigate(`/tasks/${a.task}`)}>
                <span className="dot" />
                <div>
                  <div>{a.message}</div>
                  <small className="muted">{timeAgo(a.createdAt)}</small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {showModal && (
        <Modal title="New Task" onClose={() => setShowModal(false)}>
          <TaskForm
            onSubmit={handleCreate}
            onCancel={() => setShowModal(false)}
            submitting={saving}
            serverError={formError}
          />
        </Modal>
      )}
    </div>
  );
}
