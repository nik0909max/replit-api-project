import { useCallback, useEffect, useRef } from 'react';
import { useAuthToken, createAuthenticatedFetch } from '../hooks/useAuth';
import { debugManager, withAsyncGuard } from '../lib/debug';

// Generic API response type
export interface ApiResponse<T = unknown> {
    data?: T;
    error?: string;
    success: boolean;
}

// Minimal JSON-compatible type for request bodies
export type JsonValue = string | number | boolean | null | { [key: string]: JsonValue } | JsonValue[];

export function useApiClient() {
    const { getValidToken, isAuthenticated, token } = useAuthToken();
    const requestCountRef = useRef(0);
    const activeRequestsRef = useRef(new Set<AbortController>());

    const authenticatedFetch = createAuthenticatedFetch(getValidToken);

    // Cleanup on unmount
    useEffect(() => {
        // Capture current ref value to avoid stale ref warning in cleanup
        const controllers = activeRequestsRef.current;
        return () => {
            controllers.forEach((controller) => controller.abort());
            controllers.clear();
        };
    }, []);

    // Generic API call function with enhanced error handling
    const apiCall = useCallback(async <T = unknown>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> => {
        const requestId = `hook_${++requestCountRef.current}_${Date.now()}`;
        const controller = new AbortController();
        activeRequestsRef.current.add(controller);

        try {
            debugManager.log(`🎣 Hook API Call [${requestId}]:`, { endpoint, options: options.method || 'GET' });

            // Enhanced headers with Attribution Reporting support
            const defaultHeaders: Record<string, string> = {
                'X-Request-ID': requestId,
            };

            // Add Attribution Reporting headers for conversion tracking endpoints
            if (endpoint.includes('attribution') || endpoint.includes('conversion') || endpoint.includes('tracking')) {
                // Modified: Using structured header (dictionary) format
                defaultHeaders['Attribution-Reporting-Eligible'] = 'trigger=?1';
                defaultHeaders['Attribution-Reporting-Support'] = 'os=?1';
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
                30000 // 30 second timeout
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({
                    error: `Request failed with status ${response.status}`
                }));

                debugManager.log(`❌ Hook API Error [${requestId}]:`, {
                    status: response.status,
                    error: errorData.error
                });

                return {
                    success: false,
                    error: errorData.error || `Request failed with status ${response.status}`,
                };
            }

            const data = await withAsyncGuard(
                response.json(),
                'response_json_parse',
                5000
            );

            debugManager.log(`✅ Hook API Success [${requestId}]:`, { status: response.status });

            return {
                success: true,
                data,
            };
        } catch (error) {
            debugManager.log(`❌ Hook API Exception [${requestId}]:`, error);

            let errorMessage = 'Unknown error occurred';
            if (error instanceof Error) {
                if (error.name === 'AbortError') {
                    errorMessage = 'Request was cancelled';
                } else if (error.message.includes('timeout')) {
                    errorMessage = 'Request timed out';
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

    // GET request
    const get = useCallback(<T = unknown>(endpoint: string): Promise<ApiResponse<T>> => {
        return apiCall<T>(endpoint, { method: 'GET' });
    }, [apiCall]);

    // POST request
    const post = useCallback(<T = unknown>(
        endpoint: string,
        data?: unknown
    ): Promise<ApiResponse<T>> => {
        return apiCall<T>(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: data ? JSON.stringify(data) : undefined,
        });
    }, [apiCall]);

    // PUT request
    const put = useCallback(<T = unknown>(
        endpoint: string,
        data?: unknown
    ): Promise<ApiResponse<T>> => {
        return apiCall<T>(endpoint, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: data ? JSON.stringify(data) : undefined,
        });
    }, [apiCall]);

    // PATCH request
    const patch = useCallback(<T = unknown>(
        endpoint: string,
        data?: unknown
    ): Promise<ApiResponse<T>> => {
        return apiCall<T>(endpoint, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: data ? JSON.stringify(data) : undefined,
        });
    }, [apiCall]);

    // DELETE request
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

// Attribution Reporting API Utility Functions
// Implements Privacy Sandbox Attribution Reporting for conversion tracking

export interface ConversionData {
    conversion_type: string;
    user_id?: string;
    transaction_id?: string;
    conversion_value?: number;
    currency?: string;
    timestamp?: number;
    source?: string;
    campaign_id?: string;
    ad_group_id?: string;
    keyword?: string;
}

export interface AttributionHeaders {
    // Modified: Indicate that value is structured dictionary
    'Attribution-Reporting-Eligible': string;
    'Attribution-Reporting-Support': string;
}

// Client-side Attribution Reporting functions
export class AttributionReportingManager {
    private static instance: AttributionReportingManager;
    private baseUrl: string;
    private isSupported: boolean;

    constructor() {
        this.baseUrl = '/api/attribution';
        this.isSupported = this.checkSupport();
    }

    static getInstance(): AttributionReportingManager {
        if (!AttributionReportingManager.instance) {
            AttributionReportingManager.instance = new AttributionReportingManager();
        }
        return AttributionReportingManager.instance;
    }

    private checkSupport(): boolean {
        try {
            // Check if Attribution Reporting API is supported
            return 'attributionReporting' in document ||
'getAttributionReporting' in document ||
(typeof (window as unknown as Record<string, unknown>).AttributionReporting !== 'undefined')
        } catch {
            return false;
        }
    }

    /**
     * Register a conversion event with proper Attribution Reporting headers
     */
    async registerConversion(conversionData: ConversionData): Promise<boolean> {
        try {
            if (!conversionData.conversion_type) {
                throw new Error('conversion_type is required for conversion registration');
            }

            // Add timestamp if not provided
            const finalConversionData = {
                ...conversionData,
                timestamp: conversionData.timestamp || Date.now(),
                source: conversionData.source || 'web_app'
            };

            const response = await fetch(`${this.baseUrl}/register-conversion`, {
                method: 'POST',
                headers: {
                    // Modified: Using structured header (dictionary) format
                    'Attribution-Reporting-Eligible': 'trigger=?1',
                    'Attribution-Reporting-Support': 'os=?1',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(finalConversionData),
                credentials: 'include'
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                console.error('Attribution Reporting registration failed:', errorData);
                return false;
            }

            const result = await response.json();
            console.log('Attribution Reporting conversion registered:', result);
            return true;

        } catch (error) {
            console.error('Error registering conversion:', error);
            return false;
        }
    }

    /**
     * Register conversion using GET method with query parameters
     */
    async registerConversionGet(conversionData: ConversionData): Promise<boolean> {
        try {
            const params = new URLSearchParams();

            Object.entries(conversionData).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    params.append(key, String(value));
                }
            });

            // Add timestamp if not provided
            if (!params.has('timestamp')) {
                params.append('timestamp', String(Date.now()));
            }
            if (!params.has('source')) {
                params.append('source', 'web_app');
            }

            const response = await fetch(`${this.baseUrl}/register-conversion?${params.toString()}`, {
                method: 'GET',
                headers: {
                    // Modified: Using structured header (dictionary) format
                    'Attribution-Reporting-Eligible': 'trigger=?1',
                    'Attribution-Reporting-Support': 'os=?1',
                },
                credentials: 'include'
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                console.error('Attribution Reporting GET registration failed:', errorData);
                return false;
            }

            const result = await response.json();
            console.log('Attribution Reporting GET conversion registered:', result);
            return true;

        } catch (error) {
            console.error('Error registering GET conversion:', error);
            return false;
        }
    }

    /**
     * Test Attribution Reporting API connectivity
     */
    async testConnection(): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/test-attribution`, {
                headers: {
                    // Modified: Using structured header (dictionary) format
                    'Attribution-Reporting-Eligible': 'trigger=?1',
                    'Attribution-Reporting-Support': 'os=?1',
                },
                credentials: 'include'
            });
            const result = await response.json();
            console.log('Attribution Reporting test result:', result);

            return result.success === true;
        } catch (error) {
            console.error('Attribution Reporting test failed:', error);
            return false;
        }
    }

    /**
     * Track user registration conversion
     */
    async trackRegistration(userId: string): Promise<boolean> {
        return this.registerConversion({
            conversion_type: 'registration',
            user_id: userId,
            conversion_value: 1,
            currency: 'USD'
        });
    }

    /**
     * Track deposit conversion
     */
    async trackDeposit(userId: string, amount: number, currency: string = 'USD'): Promise<boolean> {
        return this.registerConversion({
            conversion_type: 'deposit',
            user_id: userId,
            conversion_value: amount,
            currency: currency
        });
    }

    /**
     * Track trade conversion
     */
    async trackTrade(userId: string, tradeValue: number, symbol: string): Promise<boolean> {
        return this.registerConversion({
            conversion_type: 'trade',
            user_id: userId,
            conversion_value: tradeValue,
            currency: 'USD',
            symbol: symbol
        });
    }

    /**
     * Track login conversion
     */
    async trackLogin(userId: string): Promise<boolean> {
        return this.registerConversion({
            conversion_type: 'login',
            user_id: userId,
            conversion_value: 0.1, // Small value for login events
            currency: 'USD'
        });
    }

    /**
     * Get support status
     */
    isAttributionReportingSupported(): boolean {
        return this.isSupported;
    }
}

// Export singleton instance
export const attributionManager = AttributionReportingManager.getInstance();

// Utility function to create proper fetch requests with Attribution Reporting headers
export function createAttributionFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const headers: AttributionHeaders = {
        // Modified: Using structured header (dictionary) format
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1'
    };

    return fetch(endpoint, {
        ...options,
        headers: {
            ...headers,
            ...options.headers,
        },
        credentials: 'include'
    });
}

// Helper function to check if an endpoint needs Attribution Reporting headers
export function needsAttributionHeaders(endpoint: string): boolean {
    return endpoint.includes('attribution') ||
        endpoint.includes('conversion') ||
        endpoint.includes('tracking') ||
        endpoint.includes('register-conversion');
}

// Legacy ApiClient class for backward compatibility
class ApiClient {
  private baseURL: string;
  private requestCount = 0;
  private activeRequests = new Map<string, AbortController>();
  private maxConcurrentRequests = 10;

  constructor() {
    // Use relative path for same-origin requests in Cloudflare Workers
    this.baseURL = '/api/admin';
  }

  private async handleResponse(response: Response) {
    try {
      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Unexpected content type: ${contentType || 'unknown'}`);
      }

      const data = await withAsyncGuard(
        response.json(),
        'json_parse',
        5000 // 5 second timeout for JSON parsing
      );
      
      if (!response.ok) {
        const errorMessage = this.getErrorMessage(response.status, data);
        throw new Error(errorMessage);
      }
      
      return data;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error('Invalid JSON response from server');
      }
      throw error;
    }
  }

  private getErrorMessage(status: number, data: unknown): string {
    const defaultMessages: Record<number, string> = {
      400: 'Bad request - Please check your input',
      401: 'Unauthorized - Please log in again',
      403: 'Forbidden - You do not have permission',
      404: 'Resource not found',
      408: 'Request timeout - Please try again',
      429: 'Too many requests - Please wait before retrying',
      500: 'Internal server error - Please try again later',
      502: 'Bad gateway - Service temporarily unavailable',
      503: 'Service unavailable - Please try again later',
      504: 'Gateway timeout - Request took too long',
    };

    if (data && typeof data === 'object') {
      const maybeObj = data as { error?: string; message?: string };
      return maybeObj.error || maybeObj.message || defaultMessages[status] || `HTTP ${status}: Request failed`;
    }
    return defaultMessages[status] || `HTTP ${status}: Request failed`;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const requestId = `${endpoint}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    // Prevent too many concurrent requests
    if (this.activeRequests.size >= this.maxConcurrentRequests) {
      throw new Error(`Too many concurrent requests (max: ${this.maxConcurrentRequests})`);
    }

    // Create abort controller for request cancellation
    const controller = new AbortController();
    this.activeRequests.set(requestId, controller);

    const url = `${this.baseURL}${endpoint}`;
    
    // Default headers with Attribution Reporting support
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Request-ID': requestId,
    };

    // Add Attribution Reporting headers for conversion tracking endpoints
    if (endpoint.includes('attribution') || endpoint.includes('conversion') || endpoint.includes('tracking')) {
      // Modified: Using structured header (dictionary) format
      defaultHeaders['Attribution-Reporting-Eligible'] = 'trigger=?1';
      defaultHeaders['Attribution-Reporting-Support'] = 'os=?1';
    }
    
    const config: RequestInit = {
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      credentials: 'include',
      signal: controller.signal,
      ...options,
    };

    try {
      debugManager.log(`📡 API Request [${requestId}]:`, { url, method: config.method || 'GET' });
      
      // Use safe fetch with timeout and error handling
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
      
      // Enhanced error categorization
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request was cancelled');
        }
        if (error.message.includes('timeout')) {
          throw new Error('Request timed out - Server may be overloaded');
        }
        if (error.message.includes('Failed to fetch') || 
            error.message.includes('fetch failed') ||
            error.message.includes('NetworkError')) {
          throw new Error('Network connection lost');
        }
      }
      
      throw error;
    } finally {
      // Clean up request tracking
      this.activeRequests.delete(requestId);
    }
  }

  // Request cancellation methods
  cancelRequest(requestId: string) {
    const controller = this.activeRequests.get(requestId);
    if (controller) {
      controller.abort();
      this.activeRequests.delete(requestId);
    }
  }

  cancelAllRequests() {
    this.activeRequests.forEach((controller) => controller.abort());
    this.activeRequests.clear();
  }

  // Health check with retry logic
  async healthCheck(retries = 3): Promise<unknown> {
    for (let i = 0; i < retries; i++) {
      try {
        return await this.request('/health');
      } catch (error) {
        if (i === retries - 1) throw error;
        
        // Exponential backoff
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  // Get debug information
  getDebugInfo() {
    return {
      activeRequests: this.activeRequests.size,
      requestCount: this.requestCount,
      baseURL: this.baseURL,
    };
  }

  // Attribution Reporting API endpoints
  async registerConversion(conversionData: Record<string, JsonValue>) {
    return this.request('/attribution/register-conversion', {
      method: 'POST',
      body: JSON.stringify(conversionData),
      headers: {
        // Modified: Using structured header (dictionary) format
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1',
        'Content-Type': 'application/json',
      },
    });
  }

  async registerConversionGet(queryParams: URLSearchParams) {
    return this.request(`/attribution/register-conversion?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        // Modified: Using structured header (dictionary) format
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1',
      },
    });
  }

  async testAttributionReporting() {
    return this.request('/attribution/test-attribution', {
      headers: {
        // Modified: Using structured header (dictionary) format
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1',
      },
    });
  }

  // Admin endpoints
  async getEnhancedUsers() {
    return this.request('/enhanced-users');
  }

  async getInvestors() {
    return this.request('/investors');
  }

  async getInvestments() {
    return this.request('/investments');
  }

  async getTransactions() {
    return this.request('/transactions');
  }

  async getCampaigns() {
    return this.request('/campaigns');
  }

  async getKYCReviews() {
    return this.request('/kyc-reviews');
  }

  async getCryptoFunding() {
    return this.request('/crypto-funding');
  }

  async getPricingPlans() {
    return this.request('/pricing-plans');
  }

  async scanLowPotentialClients() {
    return this.request('/scan-low-potential', { method: 'POST' });
  }

  async bulkDeleteUsers(userIds: string[]) {
    return this.request('/bulk-delete-users', {
      method: 'POST',
      body: JSON.stringify({ user_ids: userIds }),
    });
  }

  async updateUserStatus(userId: string, status: string) {
    return this.request(`/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ account_status: status }),
    });
  }

  async getSystemStats() {
    return this.request('/system-stats');
  }

  async createCryptoFunding(data: Record<string, JsonValue>) {
    return this.request('/crypto-funding', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCryptoFunding(id: number, data: Record<string, JsonValue>) {
    return this.request(`/crypto-funding/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCryptoFunding(id: number) {
    return this.request(`/crypto-funding/${id}`, {
      method: 'DELETE',
    });
  }

  // Compliance methods
  async getComplianceRecords() {
    return this.request('/compliance');
  }

  async updateComplianceRecord(id: number, data: Record<string, JsonValue>) {
    return this.request(`/compliance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async createPricingPlan(data: Record<string, JsonValue>) {
    return this.request('/pricing-plans', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Market data endpoints
  async getMarketOverview() {
    return this.request('/market/overview', { 
      headers: { 'Content-Type': 'application/json' }
    });
  }

  async getStockQuote(symbol: string) {
    return this.request(`/market/stock/${symbol}`);
  }

  async getCryptoData() {
    return this.request('/market/crypto');
  }

  async getForexData() {
    return this.request('/market/forex');
  }

  async getCommoditiesData() {
    return this.request('/market/commodities');
  }

  async searchStocks(query: string) {
    return this.request(`/market/search?q=${encodeURIComponent(query)}`);
  }

  // TwelveData API endpoints
  async getTwelveDataQuote(symbol: string) {
    return this.request(`/market/twelve-data/quote/${symbol}`);
  }

  async getTwelveDataTimeSeries(symbol: string, interval: string = '1day', outputsize: number = 30) {
    return this.request(`/market/twelve-data/time-series/${symbol}?interval=${interval}&outputsize=${outputsize}`);
  }

  async getTwelveDataCrypto(symbol: string) {
    return this.request(`/market/twelve-data/crypto/${symbol}`);
  }

  async searchTwelveDataSymbols(query: string) {
    return this.request(`/market/twelve-data/search?q=${encodeURIComponent(query)}`);
  }

  async getTwelveDataMovers() {
    return this.request('/market/twelve-data/movers');
  }

  async getTwelveDataEarnings() {
    return this.request('/market/twelve-data/earnings');
  }

  async getEnhancedMarketOverview() {
    return this.request('/market/enhanced-overview');
  }

  // Client management endpoints
  async getClientDeposits() {
    return this.request('/client-deposits', {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  async getClientBalance() {
    return this.request('/client/balance', {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  async getClientPositions() {
    return this.request('/client/positions', {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  async getClientTrades(limit: number = 50, offset: number = 0) {
    return this.request(`/client/trades?limit=${limit}&offset=${offset}`, {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  async createDeposit(data: Record<string, JsonValue>) {
    return this.request('/deposits', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Stability Treuhand API endpoints
  async getStabilityMarketData() {
    return this.request('/stability/market-data');
  }

  async getStabilityPortfolio(userId: string) {
    return this.request(`/stability/portfolio/${userId}`);
  }

  async submitStabilityTradeOrder(orderData: Record<string, JsonValue>) {
    return this.request('/stability/trade-orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getStabilityAccount() {
    return this.request('/stability/account');
  }

  async syncStabilityProfile() {
    return this.request('/stability/sync-profile', { method: 'POST' });
  }

  async getStabilityAlgorithms() {
    return this.request('/stability/algorithms');
  }

  async testStabilityConnection() {
    return this.request('/stability/test-connection');
  }
}

export const apiClient = new ApiClient();

// Make debug info available globally in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as unknown as { apiDebug: () => unknown; cancelAllRequests: () => void }).apiDebug = () => apiClient.getDebugInfo();
  (window as unknown as { apiDebug: () => unknown; cancelAllRequests: () => void }).cancelAllRequests = () => apiClient.cancelAllRequests();
}
