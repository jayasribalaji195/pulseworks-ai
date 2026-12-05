import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Settings() {
  const { user } = useAuth();
  return (
    <div>
      <div className="page-header">
        <h1>Settings</h1>
      </div>
      <div className="card">
        <h3>Profile</h3>
        <dl className="profile-list">
          <dt>Name</dt>
          <dd>{user.name}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Role</dt>
          <dd>{user.role}</dd>
        </dl>
      </div>
    </div>
  );
}
