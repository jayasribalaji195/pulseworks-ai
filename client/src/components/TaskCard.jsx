import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from './Badges.jsx';
import { formatDue } from '../utils/format.js';

export default function TaskCard({ task }) {
  const navigate = useNavigate();
  const open = () => navigate(`/tasks/${task._id}`);
  return (
    <div
      className="task-card"
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}
    >
      <div className="task-card-title" title={task.title}>
        {task.title}
      </div>
      <div className="task-card-badges">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>
      <div className="task-card-due">{formatDue(task.dueDate)}</div>
    </div>
  );
}
