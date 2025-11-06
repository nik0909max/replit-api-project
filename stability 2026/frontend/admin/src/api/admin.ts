import type { AdminSystemStats, Lead } from '../types';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: 'include' });

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export async function fetchAdminSystemStats(): Promise<AdminSystemStats> {
  return fetchJson<AdminSystemStats>('/api/admin/system-stats');
}

export async function fetchLeads(): Promise<Lead[]> {
  const leads = await fetchJson<Lead[]>('/api/leads');
  return leads.map((lead) => ({
    ...lead,
    full_name: lead.full_name ?? lead.fullName,
  }));
}
