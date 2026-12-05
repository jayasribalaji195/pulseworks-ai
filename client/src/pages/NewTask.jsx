import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TaskForm from '../components/TaskForm.jsx';
import * as taskService from '../services/taskService.js';

// Page version of SCR-04 (the dashboard also opens it as a modal).
export default function NewTask() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (payload) => {
    setSaving(true);
    setError('');
    try {
      await taskService.createTask(payload);
      navigate('/tasks');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal modal-inline">
      <h2>New Task</h2>
      <TaskForm onSubmit={handleCreate} onCancel={() => navigate('/tasks')} submitting={saving} serverError={error} />
    </div>
  );
}
