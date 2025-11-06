import { useState, useEffect } from 'react';

export interface AuthToken {
  access_token: string;
  refresh_token?: string;
  expires_at: number;
  token_type: 'Bearer';
}

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  profile?: Record<string, unknown>;
}

export interface AuthState {
  user: AuthUser | null;
  token: AuthToken | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const TOKEN_STORAGE_KEY = 'auth_token';
const USER_STORAGE_KEY = 'auth_user';

export function useAuthToken() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Load stored auth data on initialization
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        // Don't clear auth data - let valid sessions persist
        // clearCorruptedAuthData(); // REMOVED - was clearing valid sessions
        
        // Attempt to load current session
        
        // Try to fetch current session user from server
        try {
          const res = await fetch('/api/auth/me', { 
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json'
            }
          });
          if (res.ok) {
            const data = await res.json();
            const token: AuthToken = {
              access_token: 'session',
              token_type: 'Bearer',
              expires_at: Date.now() + (24 * 60 * 60 * 1000),
            };
            const user: AuthUser = {
              id: data.id || data.user_id || 'user',
              email: data.email,
              role: data.role,
              profile: data.profile,
            };
            setAuthState({ user, token, isAuthenticated: true, isLoading: false, error: null });
            return;
          }
        } catch { /* noop */ }

        setAuthState({ user: null, token: null, isAuthenticated: false, isLoading: false, error: null });
      } catch {
        // Clear any corrupted data and reset state
        try {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
        } catch {
          // Silently handle clear errors
        }
        
        // No valid authentication found (silent)
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null, // Don't show error to user, just reset silently
        });
      }
    };

    // Add a small delay to prevent race conditions, but also add a fallback timeout
    const timer = setTimeout(loadStoredAuth, 50);
    
    // Force resolution after 2 seconds to prevent infinite loading
    const fallbackTimer = setTimeout(() => {
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
      }));
    }, 2000);
    
    return () => {
      clearTimeout(timer);
      clearTimeout(fallbackTimer);
    };
  }, []);

  // Store auth data safely
  const storeAuthData = (user: AuthUser, token: AuthToken) => {
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(token));
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      // Auth data stored successfully
      setAuthState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('🚨 Failed to store auth data:', error);
      setAuthState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    }
  };

  // Clear auth data safely
  const clearAuthData = () => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      // Also clear any corrupted entries
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('dev_admin_') || key.includes('auth')) {
          try {
            localStorage.removeItem(key);
          } catch {
            // Silently continue if key removal fails
          }
        }
      });
      // Reduce cleanup logging noise
    } catch {
      // Silently handle errors
    }
    
    // Authentication cleanup completed silently
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  };

  // Login function
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // CRITICAL: Include cookies for session management
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.success) {
          // For admin login, create token from session data
          const token: AuthToken = {
            access_token: data.userData?.loginTime?.toString() || Date.now().toString(),
            token_type: 'Bearer',
            expires_at: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
          };
          
          const user: AuthUser = {
            id: data.profile?.user_id || 'admin_user',
            email: data.userData?.email || email,
            role: data.userData?.role || 'admin',
            profile: data.profile,
          };
          
          storeAuthData(user, token);
          return true;
        }
      }
      
      const errorData = await response.json().catch(() => ({ error: 'Login failed' }));
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorData.error || 'Login failed',
      }));
      return false;
      } catch {
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
          error: 'Login failed',
        }));
        return false;
      }
  };

  // Refresh token function
  const refreshToken = async (refresh_token?: string): Promise<boolean> => {
    try {
      if (!refresh_token) {
        clearAuthData();
        return false;
      }
      
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // CRITICAL: Include cookies for session management
        body: JSON.stringify({ refresh_token }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.access_token && authState.user) {
          const newToken: AuthToken = {
            access_token: data.access_token,
            refresh_token: data.refresh_token || refresh_token,
            expires_at: Date.now() + (data.expires_in * 1000),
            token_type: 'Bearer',
          };
          
          storeAuthData(authState.user, newToken);
          return true;
        }
      }
      
      clearAuthData();
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      clearAuthData();
      return false;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call logout endpoint - it's /api/auth/logout not /api/logout
      await fetch('/api/auth/logout', {
        method: 'GET',
        credentials: 'include', // CRITICAL: Include cookies to properly clear session
        headers: {
          'Content-Type': 'application/json',
        },
      }).catch(() => {}); // Ignore errors
    } finally {
      clearAuthData();
      window.location.href = '/login';
    }
  };

  // Get current valid token
  const getValidToken = async (): Promise<string | null> => {
    if (!authState.token) return null;
    
    // Check if token is still valid
    if (authState.token.expires_at > Date.now()) {
      return authState.token.access_token;
    }
    
    // Try to refresh token
    if (authState.token.refresh_token) {
      const refreshed = await refreshToken(authState.token.refresh_token);
      if (refreshed && authState.token) {
        return authState.token.access_token;
      }
    }
    
    return null;
  };

  return {
    ...authState,
    login,
    logout,
    refreshToken,
    getValidToken,
    clearError: () => setAuthState(prev => ({ ...prev, error: null })),
  };
}

// Utility function for authenticated fetch requests
export const createAuthenticatedFetch = (getValidToken: () => Promise<string | null>) => {
  return async (url: string, options: RequestInit = {}): Promise<Response> => {
    // Check if we're in development environment
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    const headers = new Headers(options.headers);
    
    // Only get token if not in development or if specifically needed
    if (!isLocalhost || url.includes('/api/users/me')) {
      const token = await getValidToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }
    
    if (!headers.has('Content-Type') && (options.method === 'POST' || options.method === 'PUT' || options.method === 'PATCH')) {
      headers.set('Content-Type', 'application/json');
    }
    
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // CRITICAL: Include cookies with all requests
    });
    
    // Handle 401 responses differently in development
    if (response.status === 401) {
      if (isLocalhost) {
        console.log('🛠️ Development mode: 401 response, but not redirecting');
        // In development, don't redirect for 401s, just log the issue
        console.warn('Authentication issue in development:', url);
      } else {
        // In production, redirect to login
        console.warn('Received 401 response, redirecting to login');
        window.location.href = '/login';
        throw new Error('Authentication required');
      }
    }
    
    return response;
  };
};

// WebSocket with authentication
export class AuthenticatedWebSocket {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private url: string;
  private protocols?: string | string[];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(url: string, token: string | null, protocols?: string | string[]) {
    this.url = url;
    this.token = token;
    this.protocols = protocols;
    this.connect();
  }

  private connect() {
    try {
      const wsUrl = this.token 
        ? `${this.url}${this.url.includes('?') ? '&' : '?'}token=${this.token}`
        : this.url;
      
      this.ws = new WebSocket(wsUrl, this.protocols);
      
      this.ws.onopen = (event) => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.onopen?.(event);
      };
      
      this.ws.onmessage = (event) => {
        this.onmessage?.(event);
      };
      
      this.ws.onerror = (event) => {
        console.error('WebSocket error:', event);
        this.onerror?.(event);
      };
      
      this.ws.onclose = (event) => {
        console.log('WebSocket closed');
        this.onclose?.(event);
        
        // Auto-reconnect logic
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          setTimeout(() => {
            console.log(`Attempting to reconnect WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            this.connect();
          }, this.reconnectDelay * this.reconnectAttempts);
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.onerror?.(error as Event);
    }
  }

  // Event handlers (to be set by consumers)
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;

  send(data: string | ArrayBufferLike | Blob | ArrayBufferView) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(data);
    } else {
      console.warn('WebSocket is not connected');
    }
  }

  close() {
    if (this.ws) {
      this.ws.close();
    }
  }

  get readyState() {
    return this.ws?.readyState ?? WebSocket.CLOSED;
  }
}
