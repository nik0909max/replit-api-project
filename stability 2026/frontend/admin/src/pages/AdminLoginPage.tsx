import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../auth/AdminAuthContext';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, error, loading } = useAdminAuth();

  const [email, setEmail] = useState('admin@stability.com');
  const [password, setPassword] = useState('admin@2024!');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email || !password) {
      setLocalError('Please enter both email and password.');
      return;
    }

    const ok = await login(email, password);
    if (ok) {
      const from = (location.state as { from?: string } | null)?.from || '/dashboard';
      navigate(from, { replace: true });
    }
  };

  const message = localError || error;

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at top, #1f2933 0, #020617 55%)',
        color: 'white',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          padding: '2.5rem',
          borderRadius: '1.5rem',
          background: 'rgba(15, 23, 42, 0.9)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          border: '1px solid rgba(148, 163, 184, 0.4)',
        }}
      >
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>Admin Portal</h1>
        <p style={{ color: '#9ca3af', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Sign in with your administrator credentials.
        </p>

        <div
          style={{
            marginBottom: '1.5rem',
            padding: '0.75rem 1rem',
            borderRadius: '0.75rem',
            background:
              'linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(22,163,74,0.05) 100%)',
            border: '1px solid rgba(34,197,94,0.4)',
            fontSize: '0.8rem',
            color: '#bbf7d0',
          }}
        >
          <div style={{ fontWeight: 600 }}>Development credentials</div>
          <div>Email: admin@stability.com</div>
          <div>Password: admin@2024!</div>
        </div>

        {message && (
          <div
            style={{
              marginBottom: '1.5rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              background:
                'linear-gradient(135deg, rgba(248,113,113,0.15) 0%, rgba(185,28,28,0.05) 100%)',
              border: '1px solid rgba(248,113,113,0.5)',
              fontSize: '0.8rem',
              color: '#fecaca',
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.65rem 0.75rem',
                borderRadius: '0.75rem',
                border: '1px solid rgba(148, 163, 184, 0.6)',
                backgroundColor: 'rgba(15,23,42,0.9)',
                color: 'white',
                fontSize: '0.9rem',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.65rem 0.75rem',
                borderRadius: '0.75rem',
                border: '1px solid rgba(148, 163, 184, 0.6)',
                backgroundColor: 'rgba(15,23,42,0.9)',
                color: 'white',
                fontSize: '0.9rem',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '0.5rem',
              padding: '0.7rem 0.75rem',
              borderRadius: '0.9rem',
              border: 'none',
              cursor: loading ? 'default' : 'pointer',
              background:
                'linear-gradient(135deg, rgba(239,68,68,1) 0%, rgba(220,38,38,1) 100%)',
              color: 'white',
              fontWeight: 600,
              fontSize: '0.95rem',
              boxShadow: '0 10px 30px rgba(248,113,113,0.4)',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in…' : 'Sign in as admin'}
          </button>
        </form>
      </div>
    </div>
  );
};
