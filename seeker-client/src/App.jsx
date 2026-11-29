import React, { createContext, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import UploadSelfie from './pages/UploadSelfie';
import CompleteProfile from './pages/CompleteProfile';
import JobListings from './pages/JobListings';
import ApplicationTracker from './pages/ApplicationTracker';

export const SeekerContext = createContext();

const ProtectedRoute = ({ seekerId, children }) => {
  if (!seekerId) {
    return <Navigate to="/signin" replace />;
  }
  return children;
};

export default function App() {
  const [seekerId, setSeekerId] = useState(() => {
    const token = localStorage.getItem('seekerToken');
    return token ? localStorage.getItem('seekerId') || '' : '';
  });
  const [seekerName, setSeekerName] = useState(() => {
    const token = localStorage.getItem('seekerToken');
    return token ? localStorage.getItem('seekerName') || '' : '';
  });
  const [profile, setProfile] = useState(null);

  const saveSeekerSession = ({ seekerId: id, name, token }) => {
    setSeekerId(id);
    setSeekerName(name || '');
    localStorage.setItem('seekerId', id);
    if (name) localStorage.setItem('seekerName', name);
    if (token) localStorage.setItem('seekerToken', token);
  };

  const logout = () => {
    setSeekerId('');
    setSeekerName('');
    setProfile(null);
    localStorage.removeItem('seekerId');
    localStorage.removeItem('seekerName');
    localStorage.removeItem('seekerToken');
  };

  return (
    <SeekerContext.Provider value={{ seekerId, seekerName, saveSeekerSession, profile, setProfile, logout }}>
      <BrowserRouter>
        <div style={styles.appContainer}>
          <nav style={styles.navbar}>
            <NavLink to="/jobs" style={styles.logoContainer}>
              <span style={styles.logoEmoji}>💼</span>
              <span style={styles.logoText}>JobBoard</span>
            </NavLink>

            <div style={styles.navLinks}>
              <NavLink
                to="/jobs"
                style={({ isActive }) => (isActive ? { ...styles.navLink, ...styles.navLinkActive } : styles.navLink)}
              >
                Jobs
              </NavLink>

              {seekerId ? (
                <>
                  <NavLink
                    to="/tracker"
                    style={({ isActive }) => (isActive ? { ...styles.navLink, ...styles.navLinkActive } : styles.navLink)}
                  >
                    My Applications
                  </NavLink>
                  <NavLink
                    to="/profile"
                    style={({ isActive }) => (isActive ? { ...styles.navLink, ...styles.navLinkActive } : styles.navLink)}
                  >
                    Profile
                  </NavLink>
                  <div style={styles.divider} />
                  {seekerName && <span style={styles.userBadge}>Hi, {seekerName.split(' ')[0]}</span>}
                  <button onClick={logout} style={styles.logoutButton}>
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <div style={styles.divider} />
                  <NavLink
                    to="/signin"
                    style={({ isActive }) => (isActive ? { ...styles.navLink, ...styles.navLinkActive } : styles.navLink)}
                  >
                    Sign In
                  </NavLink>
                  <NavLink to="/signup" style={styles.signupButton}>
                    Sign Up
                  </NavLink>
                </>
              )}
            </div>
          </nav>

          <main style={styles.mainContent}>
            <Routes>
              {/* Public Job Board as Home */}
              <Route path="/" element={<Navigate to="/jobs" replace />} />
              <Route path="/jobs" element={<JobListings />} />

              {/* Auth Routes */}
              <Route path="/signin" element={seekerId ? <Navigate to="/jobs" replace /> : <Login />} />
              <Route path="/signup" element={seekerId ? <Navigate to="/jobs" replace /> : <Register />} />
              <Route path="/register" element={<Navigate to="/signup" replace />} />

              {/* Protected Candidate Routes */}
              <Route
                path="/upload-selfie"
                element={<ProtectedRoute seekerId={seekerId}><UploadSelfie /></ProtectedRoute>}
              />
              <Route
                path="/profile"
                element={<ProtectedRoute seekerId={seekerId}><CompleteProfile /></ProtectedRoute>}
              />
              <Route
                path="/tracker"
                element={<ProtectedRoute seekerId={seekerId}><ApplicationTracker /></ProtectedRoute>}
              />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </SeekerContext.Provider>
  );
}

const styles = {
  appContainer: {
    minHeight: '100vh',
    backgroundColor: '#f9fafb',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: '14px 24px',
    borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    position: 'sticky',
    top: 0,
    zIndex: 10,
    flexWrap: 'wrap',
    gap: '16px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
  },
  logoEmoji: {
    fontSize: '1.5rem',
  },
  logoText: {
    fontWeight: '700',
    fontSize: '1.25rem',
    color: '#1d4ed8',
    letterSpacing: '-0.025em',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  navLink: {
    textDecoration: 'none',
    color: '#4b5563',
    fontWeight: '500',
    fontSize: '0.95rem',
    padding: '8px 12px',
    borderRadius: '6px',
  },
  navLinkActive: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    fontWeight: '600',
  },
  signupButton: {
    textDecoration: 'none',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontWeight: '600',
    fontSize: '0.9rem',
    padding: '8px 16px',
    borderRadius: '6px',
  },
  userBadge: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151',
    padding: '0 6px',
  },
  divider: {
    width: '1px',
    height: '20px',
    backgroundColor: '#d1d5db',
    margin: '0 4px',
  },
  logoutButton: {
    backgroundColor: 'transparent',
    border: '1px solid #e5e7eb',
    color: '#ef4444',
    fontWeight: '500',
    fontSize: '0.9rem',
    padding: '6px 12px',
    cursor: 'pointer',
    borderRadius: '6px',
  },
  mainContent: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '24px 16px',
  },
};