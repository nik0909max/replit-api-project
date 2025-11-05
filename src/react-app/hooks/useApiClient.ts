import { useCallback, useEffect, useRef } from 'react';
import { useAuthToken, createAuthenticatedFetch } from './useAuth';
import { debugManager, withAsyncGuard } from '../lib/debug';

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  success: boolean;
  status?: number;
}

export type JsonValue = string | number | boolean | null | { [key: string]: JsonValue } | JsonValue[];

// Enhanced API client with improved error handling and security
class ApiClient {
  private baseURL: string;
  private activeRequests = new Map<string, AbortController>();
  private maxConcurrentRequests = 10;

  constructor(baseURL?: string) {
    // Use provided baseURL or default to relative path
    this.baseURL = baseURL || '/api';
  }

  private async handleResponse(response: Response) {
    // Check if response is ok first
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        // If we can't parse JSON, use status text
      }
      
      throw new Error(errorMessage);
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      // For non-JSON responses, return text or empty object
      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return {};
      }
      
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return { data: text };
      }
    }

    return response.json();
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const requestId = `${endpoint}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
   
    // Prevent too many concurrent requests
    if (this.activeRequests.size >= this.maxConcurrentRequests) {
      throw new Error(`Too many concurrent requests (max: ${this.maxConcurrentRequests})`);
    }

    const controller = new AbortController();
    this.activeRequests.set(requestId, controller);

    const url = `${this.baseURL}${endpoint}`;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Request-ID': requestId,
    };

    // Add Attribution Reporting headers for conversion tracking endpoints
    if (needsAttributionHeaders(endpoint)) {
      defaultHeaders['Attribution-Reporting-Eligible'] = 'trigger';
      defaultHeaders['Attribution-Reporting-Support'] = 'os';
    }

    // Build headers allowing conditional removal of Content-Type
    const headers: Record<string, string> = { ...defaultHeaders };

    const config: RequestInit = {
      headers,
      credentials: 'include',
      signal: controller.signal,
      ...options,
    };

    // Remove Content-Type for FormData requests
    if (options.body instanceof FormData) {
      delete headers['Content-Type'];
      config.headers = headers;
    }

    try {
      debugManager.log(`📡 API Request [${requestId}]:`, { url, method: config.method || 'GET' });
     
      const response = await withAsyncGuard(
        fetch(url, config),
        `api_request_${endpoint}`,
        30000 // 30 second timeout
      );
     
      const result = await this.handleResponse(response);
      debugManager.log(`✅ API Success [${requestId}]:`, { status: response.status });
      return result;
     
    } catch (error) {
      // Only log non-network errors to reduce console spam
      if (!(error instanceof Error) || 
          (!error.message.includes('fetch failed') && 
           !error.message.includes('Failed to fetch') &&
           !error.message.includes('NetworkError'))) {
        debugManager.log(`❌ API Error [${requestId}]:`, error);
      }
      
      if (error instanceof Error) {
        // Normalize network error messages
        if (error.message.includes('Failed to fetch') || 
            error.message.includes('fetch failed') ||
            error.message.includes('NetworkError')) {
          throw new Error('Network connection lost');
        }
        // Re-throw with better context for other errors
        throw new Error(`API request failed: ${error.message}`);
      }
      
      throw new Error('Unknown API error occurred');
    } finally {
      this.activeRequests.delete(requestId);
    }
  }

  // HTTP methods
  async get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint: string, data?: JsonValue) {
    return this.request(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put(endpoint: string, data?: JsonValue) {
    return this.request(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch(endpoint: string, data?: JsonValue) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

// Check if endpoint needs Attribution Reporting headers
export function needsAttributionHeaders(endpoint: string): boolean {
  return endpoint.includes('attribution') ||
         endpoint.includes('conversion') ||
         endpoint.includes('tracking') ||
         endpoint.includes('register-conversion');
}

export function useApiClient() {
  const { getValidToken, isAuthenticated, token } = useAuthToken();
  const requestCountRef = useRef(0);
  const activeRequestsRef = useRef(new Set<AbortController>());

  const authenticatedFetch = createAuthenticatedFetch(getValidToken);

  useEffect(() => {
    return () => {
      activeRequestsRef.current.forEach(controller => controller.abort());
      activeRequestsRef.current.clear();
    };
  }, []);

  const apiCall = useCallback(async <T = unknown>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> => {
    const requestId = `hook_${++requestCountRef.current}_${Date.now()}`;
    const controller = new AbortController();
    activeRequestsRef.current.add(controller);

    try {
      debugManager.log(`🎣 Hook API Call [${requestId}]:`, { 
        endpoint, 
        method: options.method || 'GET' 
      });

      const defaultHeaders: Record<string, string> = {
        'X-Request-ID': requestId,
      };

      // Add Attribution Reporting headers for conversion tracking endpoints
      if (needsAttributionHeaders(endpoint)) {
        defaultHeaders['Attribution-Reporting-Eligible'] = 'trigger';
        defaultHeaders['Attribution-Reporting-Support'] = 'os';
      }

      const enhancedOptions = {
        ...options,
        signal: controller.signal,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      };

      const response = await withAsyncGuard(
        authenticatedFetch(endpoint, enhancedOptions),
        `hook_request_${endpoint}`,
        30000
      );
     
      let responseData;
      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
        } else {
          responseData = await response.text();
        }
      } catch (parseError) {
        console.warn('Failed to parse response:', parseError);
        responseData = null;
      }

      if (!response.ok) {
        return {
          success: false,
          error: typeof responseData === 'object' ? 
            responseData.error || responseData.message || `Request failed with status ${response.status}` :
            `Request failed with status ${response.status}`,
          status: response.status,
        };
      }
     
      return {
        success: true,
        data: responseData as T,
        status: response.status,
      };

    } catch (error) {
      // Only log error if it's not a network connectivity issue (reduce spam)
      if (!(error instanceof Error) || 
          (!error.message.includes('fetch failed') && 
           !error.message.includes('Network connection lost') &&
           !error.message.includes('Failed to fetch'))) {
        debugManager.log(`❌ Hook API Exception [${requestId}]:`, error);
      }
     
      let errorMessage = 'Unknown error occurred';
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Request was cancelled';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out';
        } else if (error.message.includes('fetch failed') || 
                   error.message.includes('Failed to fetch') ||
                   error.message.includes('NetworkError')) {
          errorMessage = 'Network connection lost';
        } else {
          errorMessage = error.message;
        }
      }
     
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      activeRequestsRef.current.delete(controller);
    }
  }, [authenticatedFetch]);

  // HTTP methods
  const get = useCallback(<T = unknown>(endpoint: string): Promise<ApiResponse<T>> => {
    return apiCall<T>(endpoint, { method: 'GET' });
  }, [apiCall]);

  const post = useCallback(<T = unknown>(
    endpoint: string,
    data?: JsonValue
  ): Promise<ApiResponse<T>> => {
    return apiCall<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }, [apiCall]);

  const put = useCallback(<T = unknown>(
    endpoint: string,
    data?: JsonValue
  ): Promise<ApiResponse<T>> => {
    return apiCall<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }, [apiCall]);

  const patch = useCallback(<T = unknown>(
    endpoint: string,
    data?: JsonValue
  ): Promise<ApiResponse<T>> => {
    return apiCall<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }, [apiCall]);

  const del = useCallback(<T = unknown>(endpoint: string): Promise<ApiResponse<T>> => {
    return apiCall<T>(endpoint, { method: 'DELETE' });
  }, [apiCall]);

  return {
    get,
    post,
    put,
    patch,
    delete: del,
    apiCall,
    isAuthenticated,
    token,
  };
}

// Utility functions for common API patterns
export const handleApiResponse = <T>(
  response: ApiResponse<T>,
  onSuccess?: (data: T) => void,
  onError?: (error: string) => void
) => {
  if (response.success && response.data) {
    onSuccess?.(response.data);
  } else if (response.error) {
    onError?.(response.error);
  }
};

export const withErrorHandling = async <T>(
  apiCall: () => Promise<ApiResponse<T>>,
  errorHandler?: (error: string) => void
): Promise<T | null> => {
  try {
    const response = await apiCall();
    if (response.success && response.data) {
      return response.data;
    } else if (response.error) {
      errorHandler?.(response.error);
      return null;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    errorHandler?.(errorMessage);
  }
  return null;
};

// Retry logic for failed requests
export const withRetry = async <T>(
  apiCall: () => Promise<ApiResponse<T>>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<ApiResponse<T>> => {
  let lastError: ApiResponse<T> | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await apiCall();
      if (result.success) {
        return result;
      }
      lastError = result;
      
      // Don't retry on client errors (4xx)
      if (result.status && result.status >= 400 && result.status < 500) {
        return result;
      }
      
    } catch (error) {
      lastError = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
    
    // Wait before retrying (exponential backoff)
    if (attempt < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, delayMs * Math.pow(2, attempt)));
    }
  }
  
  return lastError || { success: false, error: 'All retry attempts failed' };
};

// Create a singleton API client instance
export const apiClient = new ApiClient();
