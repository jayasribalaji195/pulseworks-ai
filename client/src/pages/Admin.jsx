import React, { useEffect, useState } from 'react';
import * as taskService from '../services/taskService.js';

export default function Admin() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    taskService
      .listUsers(page)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [page]);

  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return <p className="muted">Loading…</p>;

  return (
    <div>
      <div className="page-header">
        <h1>Admin: Users</h1>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pager">
          <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </button>
          <span>
            Page {data.page} of {data.totalPages} ({data.total} users)
          </span>
          <button className="btn btn-secondary" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
