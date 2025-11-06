export type UserRole = 'admin' | 'client' | 'support' | string;

export interface AdminUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface LoginResponse {
  success?: boolean;
  user?: AdminUser;
  token?: string;
  error?: string;
  requires2FA?: boolean;
  userId?: string;
  message?: string;
}

export interface AdminSystemStats {
  totalUsers: number;
  activeUsers: number;
  totalTrades: number;
  totalVolume: number;
  systemHealth: string;
}

export interface Lead {
  id?: number | string;
  title?: string | null;
  full_name?: string;
  fullName?: string; // frontend sometimes uses camelCase
  email: string;
  phone: string;
  location?: string | null;
  address?: string | null;
  investment?: number | null;
  status?: string;
  created_at?: string;
  updated_at?: string;
}
