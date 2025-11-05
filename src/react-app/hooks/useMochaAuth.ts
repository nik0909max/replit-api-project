import { useAuthToken, AuthUser } from './useAuth';

/**
 * Compatibility wrapper for Mocha authentication service
 * Provides the same interface as @getmocha/users-service/react
 */

// Extended user type to match Mocha service expectations
interface MochaUser extends AuthUser {
  google_user_data?: {
    name?: string;
    email?: string;
    picture?: string;
  };
}

export function useAuth() {
  const authState = useAuthToken();

  // Wrap the user object to include google_user_data for compatibility
  const user: MochaUser | null = authState.user ? {
    ...authState.user,
    google_user_data: {
      name: authState.user.profile?.name as string || authState.user.email.split('@')[0],
      email: authState.user.email,
      picture: authState.user.profile?.picture as string || undefined,
    }
  } : null;

  /**
   * Exchange authorization code for session token
   * Stub implementation - returns a resolved promise
   */
  const exchangeCodeForSessionToken = async (): Promise<void> => {
    // This is a stub - in a real implementation, this would exchange
    // an OAuth code for a session token
    console.log('exchangeCodeForSessionToken called (stub implementation)');
    return Promise.resolve();
  };

  /**
   * Redirect to OAuth login flow
   * Stub implementation - logs a message
   */
  const redirectToLogin = async (): Promise<void> => {
    // This is a stub - in a real implementation, this would redirect
    // to the OAuth provider's login page
    console.log('redirectToLogin called (stub implementation)');
    console.log('Redirecting to /login');
    window.location.href = '/login';
    return Promise.resolve();
  };

  return {
    // User data
    user,
    
    // Auth state
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    isPending: authState.isLoading, // Alias for compatibility
    error: authState.error,
    
    // Auth methods
    login: authState.login,
    logout: authState.logout,
    
    // Mocha-specific methods (stubs)
    exchangeCodeForSessionToken,
    redirectToLogin,
  };
}
