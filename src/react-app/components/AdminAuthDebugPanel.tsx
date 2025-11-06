import React, { useEffect, useState } from 'react';

interface DebugAuthUser {
  id?: string;
  email?: string;
  role?: string;
}

interface DebugAuthResponse {
  environment?: string;
  hasSessionCookie?: boolean;
  sessionTokenPreview?: string | null;
  user?: DebugAuthUser | null;
  error?: string;
}

export default function AdminAuthDebugPanel() {
  const [data, setData] = useState<DebugAuthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only run in browser
    let isMounted = true;

    const fetchDebug = async () => {
      try {
        const res = await fetch('/api/admin/debug-auth', {
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status}: ${text || 'Failed to load debug-auth'}`);
        }

        const json = (await res.json()) as DebugAuthResponse;
        if (isMounted) {
          setData(json);
          setError(null);
        }
      } catch (err) {
        if (!isMounted) return;
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setData(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDebug();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mb-4 rounded-lg border border-sky-500/40 bg-sky-950/40 px-3 py-2 text-xs text-sky-100 flex items-center gap-2">
        <span className="inline-block h-3 w-3 animate-spin rounded-full border border-sky-400 border-t-transparent" />
        <span>Checking admin auth state...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-100 flex items-center gap-2">
        <span className="font-semibold">Auth debug error:</span>
        <span className="truncate" title={error}>{error}</span>
      </div>
    );
  }

  const env = data?.environment ?? 'unknown';
  const hasCookie = data?.hasSessionCookie ? 'present' : 'missing';
  const email = data?.user?.email ?? 'anonymous';
  const role = data?.user?.role ?? 'unknown';

  return (
    <div className="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-[11px] text-emerald-100 flex flex-wrap items-center gap-3">
      <span className="font-semibold uppercase tracking-wide text-emerald-300">
        Admin Auth Debug (dev-only)
      </span>
      <span className="px-2 py-0.5 rounded-full bg-emerald-800/60 text-emerald-100 border border-emerald-500/60">
        env: <span className="font-mono">{env}</span>
      </span>
      <span className="px-2 py-0.5 rounded-full bg-sky-800/60 text-sky-100 border border-sky-500/60">
        cookie: <span className="font-mono">{hasCookie}</span>
      </span>
      <span className="px-2 py-0.5 rounded-full bg-slate-800/60 text-slate-100 border border-slate-500/60">
        user: <span className="font-mono">{email}</span> ({role})
      </span>
      {data?.sessionTokenPreview && (
        <span className="px-2 py-0.5 rounded-full bg-indigo-800/60 text-indigo-100 border border-indigo-500/60">
          token: <span className="font-mono">{data.sessionTokenPreview}</span>
        </span>
      )}
    </div>
  );
}
