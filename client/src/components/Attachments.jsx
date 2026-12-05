import React, { useRef, useState } from 'react';
import * as taskService from '../services/taskService.js';
import { fetchFileBlobUrl } from '../services/api.js';
import { formatSize } from '../utils/format.js';

const MAX = 5 * 1024 * 1024;
const ALLOWED = ['image/png', 'image/jpeg'];

export default function Attachments({ task, onChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const handleFiles = async (fileList) => {
    setMessage('');
    for (const file of Array.from(fileList)) {
      if (!ALLOWED.includes(file.type)) {
        setMessage(`"${file.name}" rejected: only PNG and JPG files are allowed.`);
        window.alert(`"${file.name}" is not a supported type. Only PNG and JPG files are allowed.`);
        continue;
      }
      if (file.size > MAX) {
        setMessage(`"${file.name}" rejected: file exceeds the 5 MB limit.`);
        window.alert(`"${file.name}" exceeds the 5 MB limit.`);
        continue;
      }
      setBusy(true);
      try {
        const { task: updated } = await taskService.uploadAttachment(task._id, file);
        onChange(updated);
      } catch (e) {
        setMessage(e.message);
        window.alert(e.message);
      } finally {
        setBusy(false);
      }
    }
  };

  const remove = async (att) => {
    try {
      const { task: updated } = await taskService.deleteAttachment(task._id, att._id);
      onChange(updated);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const open = async (att) => {
    try {
      const url = await fetchFileBlobUrl(att.filename);
      window.open(url, '_blank', 'noopener');
    } catch (e) {
      setMessage(e.message);
    }
  };

  return (
    <div className="card">
      <h3>Attachments</h3>
      <ul className="file-list">
        {task.attachments.length === 0 && <li className="muted">No attachments yet.</li>}
        {task.attachments.map((a) => (
          <li key={a._id}>
            <button className="link-btn" onClick={() => open(a)}>
              {a.originalName} {formatSize(a.size)}
            </button>
            <button className="remove-btn" onClick={() => remove(a)} aria-label={`Remove ${a.originalName}`}>
              x
            </button>
          </li>
        ))}
      </ul>

      <div
        className={dragging ? 'dropzone dragging' : 'dropzone'}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      >
        {busy ? 'Uploading…' : 'Drop PNG / JPG here (max 5 MB)'}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg"
          multiple
          hidden
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      {message && <div className="error-banner" role="alert">{message}</div>}
    </div>
  );
}
