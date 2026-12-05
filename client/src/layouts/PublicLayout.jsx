import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import SystemBanner from '../components/SystemBanner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (!loading && user) {
    const dest = location.state?.from?.pathname || '/tasks';
    return <Navigate to={dest} replace />;
  }
  return (
    <div className="public-layout">
      <SystemBanner />
      <main className="public-main">
        <Outlet />
      </main>
    </div>
  );
}
