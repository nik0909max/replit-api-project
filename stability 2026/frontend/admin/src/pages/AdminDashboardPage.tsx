import React, { useEffect, useState } from 'react';
import { useAdminAuth } from '../auth/AdminAuthContext';
import type { AdminSystemStats, Lead } from '../types';
import { fetchAdminSystemStats, fetchLeads } from '../api/admin';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAdminAuth();

  const [stats, setStats] = useState<AdminSystemStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsError, setLeadsError] = useState<string | null>(null);
  const [leadsLoading, setLeadsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatsLoading(true);
      setLeadsLoading(true);
      setStatsError(null);
      setLeadsError(null);

      try {
        const [statsRes, leadsRes] = await Promise.all([
          fetchAdminSystemStats(),
          fetchLeads(),
        ]);
        if (!cancelled) {
          setStats(statsRes);
          setLeads(leadsRes);
        }
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : 'Failed to load admin data';
          setStatsError(msg);
          setLeadsError(msg);
        }
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
          setLeadsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '2rem',
        background: 'radial-gradient(circle at top, #020617 0, #020617 55%)',
        color: 'white',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
        }}
      >
        <div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>Stability 2026 – Admin</div>
          <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Secure admin dashboard</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user && (
            <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
              <div>{user.email}</div>
              <div style={{ color: '#a5b4fc' }}>role: {user.role}</div>
            </div>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '999px',
              border: '1px solid rgba(148,163,184,0.6)',
              backgroundColor: 'transparent',
              color: 'white',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <main style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)', gap: '1.5rem' }}>
        {/* System stats cards */}
        <section
          style={{
            padding: '1.5rem',
            borderRadius: '1rem',
            background: 'rgba(15,23,42,0.9)',
            border: '1px solid rgba(148,163,184,0.4)',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>System overview</h2>
          {statsLoading && <div style={{ fontSize: '0.9rem', color: '#9ca3af' }}>Loading system stats…</div>}
          {statsError && !statsLoading && (
            <div style={{ fontSize: '0.85rem', color: '#fecaca' }}>{statsError}</div>
          )}
          {stats && !statsLoading && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                gap: '0.75rem',
                fontSize: '0.85rem',
              }}
            >
              <StatCard label="Total users" value={stats.totalUsers.toLocaleString()} />
              <StatCard label="Active users" value={stats.activeUsers.toLocaleString()} />
              <StatCard label="Total trades" value={stats.totalTrades.toLocaleString()} />
              <StatCard
                label="Total volume"
                value={
                  stats.totalVolume >= 1_000_000
                    ? `$${(stats.totalVolume / 1_000_000).toFixed(1)}M`
                    : `$${stats.totalVolume.toLocaleString()}`
                }
              />
              <StatCard label="System health" value={stats.systemHealth} />
            </div>
          )}
        </section>

        {/* Recent leads preview */}
        <section
          style={{
            padding: '1.5rem',
            borderRadius: '1rem',
            background: 'rgba(15,23,42,0.9)',
            border: '1px solid rgba(148,163,184,0.4)',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Recent leads</h2>
          {leadsLoading && <div style={{ fontSize: '0.9rem', color: '#9ca3af' }}>Loading leads…</div>}
          {leadsError && !leadsLoading && (
            <div style={{ fontSize: '0.85rem', color: '#fecaca' }}>{leadsError}</div>
          )}
          {!leadsLoading && !leadsError && leads.length === 0 && (
            <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>No leads found yet.</div>
          )}
          {!leadsLoading && leads.length > 0 && (
            <div style={{ maxHeight: 260, overflow: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#9ca3af' }}>
                    <th style={{ paddingBottom: '0.35rem' }}>Name</th>
                    <th style={{ paddingBottom: '0.35rem' }}>Email</th>
                    <th style={{ paddingBottom: '0.35rem' }}>Phone</th>
                    <th style={{ paddingBottom: '0.35rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.slice(0, 5).map((lead) => (
                    <tr key={lead.id ?? lead.email}>
                      <td style={{ padding: '0.25rem 0', borderTop: '1px solid rgba(30,64,175,0.4)' }}>
                        {lead.full_name || lead.fullName || '—'}
                      </td>
                      <td style={{ padding: '0.25rem 0', borderTop: '1px solid rgba(30,64,175,0.4)' }}>
                        {lead.email}
                      </td>
                      <td style={{ padding: '0.25rem 0', borderTop: '1px solid rgba(30,64,175,0.4)' }}>
                        {lead.phone}
                      </td>
                      <td style={{ padding: '0.25rem 0', borderTop: '1px solid rgba(30,64,175,0.4)' }}>
                        <span
                          style={{
                            padding: '0.1rem 0.5rem',
                            borderRadius: '999px',
                            border: '1px solid rgba(96,165,250,0.6)',
                            fontSize: '0.75rem',
                            textTransform: 'capitalize',
                          }}
                        >
                          {lead.status || 'new'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value }) => (
  <div
    style={{
      padding: '0.9rem 1rem',
      borderRadius: '0.75rem',
      background: 'radial-gradient(circle at top left, rgba(59,130,246,0.35), rgba(15,23,42,0.9))',
      border: '1px solid rgba(129,140,248,0.5)',
    }}
  >
    <div style={{ fontSize: '0.8rem', color: '#cbd5f5', marginBottom: '0.25rem' }}>{label}</div>
    <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{value}</div>
  </div>
);
