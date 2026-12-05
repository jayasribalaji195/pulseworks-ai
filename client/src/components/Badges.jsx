import React from 'react';
import { priorityLabel, statusLabel } from '../utils/format.js';

export const StatusBadge = ({ status }) => (
  <span className={`pill status-${status}`}>{statusLabel(status)}</span>
);

export const PriorityBadge = ({ priority }) => (
  <span className={`pill priority-${priority}`}>{priorityLabel(priority)}</span>
);
