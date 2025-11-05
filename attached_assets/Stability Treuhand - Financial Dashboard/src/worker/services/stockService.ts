import axios from 'axios';

const BASE_URL = 'https://api.twelvedata.com';

export interface StockQuote {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  datetime: string;
  timestamp: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  previous_close: string;
  change: string;
  percent_change: string;
  average_volume: string;
  is_market_open: boolean;
  fifty_two_week: {
    low: string;
    high: string;
    low_change: string;
    high_change: string;
    low_change_percent: string;
    high_change_percent: string;
    range: string;
  };
}

export interface TimeSeriesData {
  meta: {
    symbol: string;
    interval: string;
    currency: string;
    exchange_timezone: string;
    exchange: string;
    mic_code: string;
    type: string;
  };
  values: Array<{
    datetime: string;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
  }>;
  status: string;
}

export interface CryptoQuote {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  datetime: string;
  timestamp: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  previous_close: string;
  change: string;
  percent_change: string;
  average_volume: string;
  market_cap: string;
}

export class TwelveDataService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async fetchStockQuote(symbol: string): Promise<StockQuote> {
    try {
      const response = await axios.get(`${BASE_URL}/quote`, {
        params: {
          symbol,
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching stock quote:', error);
      throw error;
    }
  }

  async fetchTimeSeries(symbol: string, interval: string = '1day', outputsize: number = 30): Promise<TimeSeriesData> {
    try {
      const response = await axios.get(`${BASE_URL}/time_series`, {
        params: {
          symbol,
          interval,
          outputsize,
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching time series data:', error);
      throw error;
    }
  }

  async fetchCryptoQuote(symbol: string): Promise<CryptoQuote> {
    try {
      const response = await axios.get(`${BASE_URL}/quote`, {
        params: {
          symbol,
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching crypto quote:', error);
      throw error;
    }
  }

  async fetchMultipleQuotes(symbols: string[]): Promise<StockQuote[]> {
    try {
      const symbolsString = symbols.join(',');
      const response = await axios.get(`${BASE_URL}/quote`, {
        params: {
          symbol: symbolsString,
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      // Handle both single quote and array of quotes
      return Array.isArray(response.data) ? response.data : [response.data];
    } catch (error) {
      console.error('Error fetching multiple quotes:', error);
      throw error;
    }
  }

  async fetchForexPairs(pairs: string[]): Promise<Array<Record<string, unknown>>> {
    try {
      const pairString = pairs.join(',');
      const response = await axios.get(`${BASE_URL}/quote`, {
        params: {
          symbol: pairString,
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      return Array.isArray(response.data) ? response.data : [response.data];
    } catch (error) {
      console.error('Error fetching forex data:', error);
      throw error;
    }
  }

  async fetchCommodities(): Promise<StockQuote[]> {
    try {
      const commoditySymbols = ['GOLD', 'SILVER', 'CRUDE_OIL', 'NATURAL_GAS', 'COPPER'];
      return await this.fetchMultipleQuotes(commoditySymbols);
    } catch (error) {
      console.error('Error fetching commodities data:', error);
      throw error;
    }
  }

  async searchSymbols(query: string): Promise<Array<Record<string, unknown>>> {
    try {
      const response = await axios.get(`${BASE_URL}/symbol_search`, {
        params: {
          symbol: query,
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      return response.data.data || [];
    } catch (error) {
      console.error('Error searching symbols:', error);
      throw error;
    }
  }

  async fetchMarketMovers(): Promise<Record<string, unknown>> {
    try {
      const response = await axios.get(`${BASE_URL}/market_movers/stocks`, {
        params: {
          country: 'United States',
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching market movers:', error);
      throw error;
    }
  }

  async fetchEarningsCalendar(): Promise<Array<Record<string, unknown>>> {
    try {
      const response = await axios.get(`${BASE_URL}/earnings_calendar`, {
        params: {
          apikey: this.apiKey
        }
      });
      
      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'API error');
      }
      
      return response.data.earnings || [];
    } catch (error) {
      console.error('Error fetching earnings calendar:', error);
      throw error;
    }
  }
}

export default TwelveDataService;
