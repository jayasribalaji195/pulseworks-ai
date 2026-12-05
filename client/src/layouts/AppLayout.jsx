import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import SystemBanner from '../components/SystemBanner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/tasks${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initial = (user?.name || user?.email || '?').charAt(0).toUpperCase();

  return (
    <div className="app-layout">
      <SystemBanner />
      <header className="navbar">
        <div className="brand">PulseWorks</div>
        <form className="global-search" onSubmit={submitSearch} role="search">
          <input
            type="search"
            placeholder="Search tasks"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tasks"
          />
        </form>
        <div className="avatar-wrap">
          <button className="avatar" onClick={() => setMenuOpen((o) => !o)} aria-label="Profile menu">
            {initial}
          </button>
          {menuOpen && (
            <div className="avatar-menu">
              <div className="avatar-menu-name">{user.name}</div>
              <div className="avatar-menu-email">{user.email}</div>
              <div className="avatar-menu-role">Role: {user.role}</div>
              <button className="btn btn-secondary btn-block" onClick={handleLogout}>
                Log out
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="app-body">
        <nav className="sidebar" aria-label="Primary">
          <NavLink to="/tasks" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Tasks
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Analytics
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            Settings
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
              Admin
            </NavLink>
          )}
        </nav>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
