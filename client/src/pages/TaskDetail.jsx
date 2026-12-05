import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import Attachments from '../components/Attachments.jsx';
import * as taskService from '../services/taskService.js';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/format.js';

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState(null);

  useEffect(() => {
    taskService
      .getTask(id)
      .then((d) => setTask(d.task))
      .catch((e) => setError(e.message));
  }, [id]);

  const patch = async (changes) => {
    try {
      const { task: updated } = await taskService.updateTask(id, changes);
      setTask(updated);
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this task and its attachments?')) return;
    try {
      await taskService.deleteTask(id);
      navigate('/tasks', { replace: true });
    } catch (e) {
      setError(e.message);
    }
  };

  const summarize = async () => {
    setSummarizing(true);
    try {
      const { task: updated } = await taskService.summarizeTask(id);
      setTask(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setSummarizing(false);
    }
  };

  const ask = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    try {
      setAnswer(await taskService.askTask(id, question));
    } catch (err) {
      setError(err.message);
    } finally {
      setAsking(false);
    }
  };

  if (error && !task) {
    return (
      <div>
        <div className="error-banner">{error}</div>
        <Link to="/tasks">← Back to tasks</Link>
      </div>
    );
  }
  if (!task) return <p className="muted">Loading…</p>;

  return (
    <div className="detail-layout">
      <section className="detail-main">
        <Link to="/tasks" className="back-link">
          ← Back to tasks
        </Link>
        <h1>{task.title}</h1>
        <div className="detail-badges">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          <select value={task.status} onChange={(e) => patch({ status: e.target.value })} aria-label="Change status">
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select value={task.priority} onChange={(e) => patch({ priority: e.target.value })} aria-label="Change priority">
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button className="btn btn-danger" onClick={remove}>
            Delete
          </button>
        </div>
        {error && <div className="error-banner">{error}</div>}

        <div className="card description">{task.description || <span className="muted">No description.</span>}</div>

        <Attachments task={task} onChange={setTask} />
      </section>

      <aside className="detail-side">
        <div className="card">
          <h3>AI summary</h3>
          <button className="btn btn-primary" onClick={summarize} disabled={summarizing}>
            {summarizing ? 'Summarising…' : 'Summarise'}
          </button>
          <div className="summary-box">{task.aiSummary || <span className="muted">No summary yet.</span>}</div>
        </div>

        <div className="card">
          <h3>Ask your documents</h3>
          <form className="ask-form" onSubmit={ask}>
            <input
              type="text"
              placeholder="Question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button className="btn btn-primary" disabled={asking}>
              {asking ? '…' : 'Ask'}
            </button>
          </form>
          <div className="summary-box">{answer ? answer.answer : <span className="muted">Answers appear here.</span>}</div>
          <small className="muted">
            Sources: {answer ? answer.sources.map((s) => s.name).join(', ') : 'none yet'}
          </small>
        </div>
      </aside>
    </div>
  );
}
