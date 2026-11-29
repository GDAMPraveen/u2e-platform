import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AdminContext } from '../App';

export default function AdminLogin() {
  const { login } = useContext(AdminContext);
  const navigate = useNavigate();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [form, setForm] = useState({
    companyName: '',
    username: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (mode === 'signin') {
        const res = await axios.post('/api/admin/login', {
          username: form.username.trim().toLowerCase(),
          password: form.password,
        });

        login({
          adminId: res.data.adminId,
          companyName: res.data.companyName,
          token: res.data.token,
        });
      } else {
        const res = await axios.post('/api/admin/seed', {
          companyName: form.companyName.trim(),
          username: form.username.trim().toLowerCase(),
          password: form.password,
        });

        login({
          adminId: res.data.admin._id,
          companyName: res.data.admin.companyName,
          token: res.data.token,
        });
      }

      navigate('/jobs');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          (mode === 'signin'
            ? 'Invalid username or password.'
            : 'Could not create recruiter account. Please try again.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await axios.post('/api/admin/seed', {
        username: 'recruiter_' + Math.floor(Math.random() * 10000),
        password: 'AdminPassword123',
        companyName: 'TechSolutions India',
      });

      login({
        adminId: res.data.admin._id,
        companyName: res.data.admin.companyName,
        token: res.data.token,
      });

      navigate('/jobs');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create demo workspace.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.iconContainer}>
          <svg style={styles.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>

        <div style={styles.header}>
          <h2 style={styles.title}>Employer Portal</h2>
          <p style={styles.subtitle}>
            {mode === 'signin'
              ? 'Sign in to manage jobs and review candidates'
              : 'Create a recruiter account for your company'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div style={styles.tabs}>
          <button
            type="button"
            onClick={() => switchMode('signin')}
            style={mode === 'signin' ? { ...styles.tab, ...styles.tabActive } : styles.tab}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            style={mode === 'signup' ? { ...styles.tab, ...styles.tabActive } : styles.tab}
          >
            Create Account
          </button>
        </div>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'signup' && (
            <div style={styles.inputGroup}>
              <label style={styles.label} htmlFor="companyName">Company Name</label>
              <input
                id="companyName"
                name="companyName"
                placeholder="e.g. Acme Technologies"
                required
                value={form.companyName}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label} htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              placeholder="e.g. hr_acme"
              required
              value={form.username}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label} htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              minLength={6}
              placeholder="Enter password"
              required
              value={form.password}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              ...styles.button,
              opacity: isLoading ? 0.75 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer',
            }}
          >
            {isLoading
              ? mode === 'signin'
                ? 'Signing In...'
                : 'Creating Account...'
              : mode === 'signin'
              ? 'Sign In'
              : 'Create Recruiter Account'}
          </button>
        </form>

        <div style={styles.dividerRow}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>or</span>
          <span style={styles.dividerLine} />
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={isLoading}
          style={{
            ...styles.demoButton,
            opacity: isLoading ? 0.7 : 1,
            cursor: isLoading ? 'not-allowed' : 'pointer',
          }}
        >
          Quick Demo Workspace (Auto-Generate)
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '80vh',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  card: {
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: '440px',
    padding: '36px 32px',
    borderRadius: '16px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
    border: '1px solid #e2e8f0',
  },
  iconContainer: {
    width: '56px',
    height: '56px',
    backgroundColor: '#0f172a',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px auto',
  },
  icon: {
    width: '28px',
    height: '28px',
    color: '#ffffff',
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  title: {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitle: {
    margin: '6px 0 0 0',
    color: '#64748b',
    fontSize: '0.9rem',
  },
  tabs: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
    backgroundColor: '#f1f5f9',
    padding: '4px',
    borderRadius: '10px',
    marginBottom: '20px',
  },
  tab: {
    padding: '10px',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: 'transparent',
    color: '#64748b',
    fontWeight: '600',
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  tabActive: {
    backgroundColor: '#ffffff',
    color: '#0f172a',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)',
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    color: '#991b1b',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '18px',
    border: '1px solid #fecaca',
    fontSize: '0.875rem',
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    padding: '11px 14px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.95rem',
    color: '#0f172a',
    outline: 'none',
  },
  button: {
    marginTop: '6px',
    width: '100%',
    padding: '13px 20px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  dividerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '20px 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#e2e8f0',
  },
  dividerText: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  demoButton: {
    width: '100%',
    padding: '11px 16px',
    backgroundColor: '#f8fafc',
    color: '#334155',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
};