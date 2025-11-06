export class ReplitAPIClient {
  constructor(maxRetries = 3, baseDelay = 1000) {
    this.maxRetries = maxRetries;
    this.baseDelay = baseDelay;
  }

  async requestWithRetry(url, options, retries = 0) {
    try {
      const response = await fetch(url, options);
      
      if (response.status === 429 && retries < this.maxRetries) {
        const delay = this.baseDelay * Math.pow(2, retries);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.requestWithRetry(url, options, retries + 1);
      }

      return response;
    } catch (error) {
      if (retries < this.maxRetries) {
        const delay = this.baseDelay * Math.pow(2, retries);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.requestWithRetry(url, options, retries + 1);
      }
      throw error;
    }
  }

  async getRepl(replId, apiKey) {
    return this.requestWithRetry(
      `https://api.replit.com/v1/repls/${replId}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
  }
}
