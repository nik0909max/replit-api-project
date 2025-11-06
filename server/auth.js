export class ReplitAuthService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  async validateApiKey(apiKey) {
    // Check cache first
    if (this.cache.has(apiKey)) {
      const cached = this.cache.get(apiKey);
      if (Date.now() - cached.timestamp < this.cacheTimeout) {
        return cached.isValid;
      }
    }

    try {
      // Validate with Replit API
      // Note: The URL 'https://api.replit.com/v1/user' is hypothetical based on the prompt.
      // In a real scenario, we would need the actual endpoint.
      // For now, I will implement a mock check if the key starts with 'sk_' or 'pk_' as suggested in the quick fix,
      // but also keep the fetch call for completeness if the endpoint exists.
      
      // Basic format check first
      if (!apiKey.startsWith('sk_') && !apiKey.startsWith('pk_')) {
          return false;
      }

      const response = await fetch('https://api.replit.com/v1/user', {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });

      // If the endpoint is 404 (because it's hypothetical), we might want to fallback or assume valid for 'sk_' in dev.
      // However, strictly following the prompt:
      const isValid = response.status === 200;
      
      // Cache the result
      this.cache.set(apiKey, {
        isValid,
        timestamp: Date.now()
      });

      return isValid;
    } catch (error) {
      console.error('Replit API validation failed:', error);
      // Fail safe: if we can't reach Replit, reject.
      return false;
    }
  }
}
