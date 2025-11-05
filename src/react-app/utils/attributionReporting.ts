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
  [key: string]: string | number | boolean | null | undefined;
}

export interface AttributionHeaders {
  'Attribution-Reporting-Eligible': 'trigger';
  'Attribution-Reporting-Support': 'os';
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
             typeof (window as Record<string, unknown>).AttributionReporting !== 'undefined';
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
          'Attribution-Reporting-Eligible': 'trigger',
          'Attribution-Reporting-Support': 'os',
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
          'Attribution-Reporting-Eligible': 'trigger',
          'Attribution-Reporting-Support': 'os',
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
          'Attribution-Reporting-Eligible': 'trigger',
          'Attribution-Reporting-Support': 'os',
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
    'Attribution-Reporting-Eligible': 'trigger',
    'Attribution-Reporting-Support': 'os'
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
