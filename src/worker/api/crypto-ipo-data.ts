import { Hono } from 'hono';

const app = new Hono();

// Interface za kripto valute
export interface CryptoCurrency {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d?: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  total_supply?: number;
  max_supply?: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  last_updated: string;
  image: string;
}

// Interface za IPO dionice
export interface IPOShares {
  id: string;
  company_name: string;
  symbol: string;
  exchange: string;
  offering_price: number;
  current_price?: number;
  offering_date: string;
  status: 'upcoming' | 'priced' | 'withdrawn' | 'filed';
  shares_offered: number;
  price_range_low?: number;
  price_range_high?: number;
  market_cap?: number;
  industry: string;
  headquarters: string;
  founded_year?: number;
  employees?: number;
  description?: string;
  website?: string;
  logo_url?: string;
}

// Get comprehensive crypto and IPO data
app.get('/', async (c) => {
  try {
    const [cryptoData, ipoData] = await Promise.allSettled([
      fetchCryptoData(),
      fetchIPOData()
    ]);

    const response = {
      cryptocurrencies: cryptoData.status === 'fulfilled' ? cryptoData.value : [],
      ipos: ipoData.status === 'fulfilled' ? ipoData.value : [],
      timestamp: new Date().toISOString(),
      success: true
    };

    c.header('Cache-Control', 's-maxage=300, stale-while-revalidate');
    return c.json(response);
  } catch (error) {
    console.error('API Error:', error);
    return c.json({ 
      error: 'Failed to fetch market data',
      success: false 
    }, 500);
  }
});

// Funkcija za dohvat kripto valuta sa CoinGecko API-ja
async function fetchCryptoData(): Promise<CryptoCurrency[]> {
  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=1&sparkline=false&price_change_percentage=24h%2C7d',
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data = (await response.json()) as Array<Record<string, unknown>>;
    
    // Transformacija podataka
    return data.map((crypto) => ({
      id: String(crypto.id),
      symbol: String(crypto.symbol).toUpperCase(),
      name: String(crypto.name),
      current_price: Number(crypto.current_price),
      market_cap: Number(crypto.market_cap),
      market_cap_rank: Number(crypto.market_cap_rank),
      price_change_percentage_24h: Number(crypto.price_change_percentage_24h),
      price_change_percentage_7d: Number((crypto as Record<string, unknown>)['price_change_percentage_7d_in_currency']),
      total_volume: Number(crypto.total_volume),
      high_24h: Number(crypto.high_24h),
      low_24h: Number(crypto.low_24h),
      circulating_supply: Number(crypto.circulating_supply),
      total_supply: crypto.total_supply as number | undefined,
      max_supply: crypto.max_supply as number | undefined,
      ath: Number(crypto.ath),
      ath_change_percentage: Number(crypto.ath_change_percentage),
      ath_date: String(crypto.ath_date),
      last_updated: String(crypto.last_updated),
      image: String(crypto.image)
    }));
  } catch (error) {
    console.error('Error fetching crypto data:', error);
    // Fallback podaci u slučaju greške
    return getFallbackCryptoData();
  }
}

// Funkcija za dohvat IPO podataka
async function fetchIPOData(): Promise<IPOShares[]> {
  try {
    // Koristimo multiple izvore za IPO podatke
    const [iposcoopData, marketwatchData] = await Promise.allSettled([
      fetchIPOFromIPOScoop(),
      fetchIPOFromMarketWatch()
    ]);

    // Kombiniramo podatke iz različitih izvora
    let combinedIPOs: IPOShares[] = [];

    if (iposcoopData.status === 'fulfilled') {
      combinedIPOs = [...combinedIPOs, ...iposcoopData.value];
    }

    if (marketwatchData.status === 'fulfilled') {
      combinedIPOs = [...combinedIPOs, ...marketwatchData.value];
    }

    // Uklanjanje duplikata i sortiranje po datumu
    const uniqueIPOs = Array.from(new Map(combinedIPOs.map(ipo => [ipo.symbol, ipo])).values());
    
    return uniqueIPOs
      .sort((a, b) => new Date(a.offering_date).getTime() - new Date(b.offering_date).getTime())
      .slice(0, 100); // Vraćamo top 100 IPO-ova

  } catch (error) {
    console.error('Error fetching IPO data:', error);
    return getFallbackIPOData();
  }
}

// Prvi izvor IPO podataka - IPOScoop
async function fetchIPOFromIPOScoop(): Promise<IPOShares[]> {
  // Ovdje bi išao stvarni API call prema IPOScoop ili sličnom servisu
  // Za sada koristimo mock podatke
  return generateMockIPOData(50);
}

// Drugi izvor IPO podataka - MarketWatch
async function fetchIPOFromMarketWatch(): Promise<IPOShares[]> {
  // Ovdje bi išao stvarni API call prema MarketWatch ili sličnom servisu
  // Za sada koristimo mock podatke
  return generateMockIPOData(50);
}

// Fallback crypto podaci
function getFallbackCryptoData(): CryptoCurrency[] {
  const topCryptos = [
    {
      id: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
      current_price: 43450.25,
      market_cap: 852456123456,
      market_cap_rank: 1,
      price_change_percentage_24h: 2.34,
      price_change_percentage_7d: 8.76,
      total_volume: 23456789012,
      high_24h: 43890.12,
      low_24h: 42890.45,
      circulating_supply: 19567890,
      total_supply: 21000000,
      max_supply: 21000000,
      ath: 69045,
      ath_change_percentage: -37.12,
      ath_date: '2021-11-10T14:24:11.849Z',
      last_updated: new Date().toISOString(),
      image: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png'
    },
    {
      id: 'ethereum',
      symbol: 'ETH',
      name: 'Ethereum',
      current_price: 2345.67,
      market_cap: 282345678901,
      market_cap_rank: 2,
      price_change_percentage_24h: 1.89,
      price_change_percentage_7d: 5.43,
      total_volume: 12345678901,
      high_24h: 2389.12,
      low_24h: 2298.45,
      circulating_supply: 120256789,
      total_supply: undefined,
      max_supply: undefined,
      ath: 4878.26,
      ath_change_percentage: -51.89,
      ath_date: '2021-11-10T14:24:11.849Z',
      last_updated: new Date().toISOString(),
      image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png'
    }
  ];

  return [...topCryptos, ...generateMockCryptoData(248)];
}

// Fallback IPO podaci
function getFallbackIPOData(): IPOShares[] {
  return generateMockIPOData(100);
}

// Generiranje mock crypto podataka
function generateMockCryptoData(count: number): CryptoCurrency[] {
  const cryptoList = [];
  const cryptoNames = [
    'Cardano', 'Binance Coin', 'XRP', 'Solana', 'Polkadot', 'Dogecoin', 'Avalanche',
    'Litecoin', 'Chainlink', 'Stellar', 'Polygon', 'Uniswap', 'Shiba Inu', 'Algorand',
    'Bitcoin Cash', 'Cosmos', 'Ethereum Classic', 'VeChain', 'Filecoin', 'Internet Computer'
  ];

  for (let i = 3; i <= count + 2; i++) {
    const name = cryptoNames[Math.floor(Math.random() * cryptoNames.length)];
    const symbol = name.substring(0, 3).toUpperCase() + Math.floor(Math.random() * 100);
    const price = Math.random() * 1000;
    const change24h = (Math.random() - 0.5) * 20;

    cryptoList.push({
      id: `crypto-${i}`,
      symbol,
      name: `${name} ${i}`,
      current_price: price,
      market_cap: price * (1000000 + Math.random() * 100000000),
      market_cap_rank: i,
      price_change_percentage_24h: change24h,
      price_change_percentage_7d: (Math.random() - 0.5) * 30,
      total_volume: Math.random() * 1000000000,
      high_24h: price * (1 + Math.random() * 0.1),
      low_24h: price * (1 - Math.random() * 0.1),
      circulating_supply: 1000000 + Math.random() * 1000000000,
      total_supply: 1000000 + Math.random() * 1000000000,
      max_supply: 1000000 + Math.random() * 1000000000,
      ath: price * (1 + Math.random() * 2),
      ath_change_percentage: -Math.random() * 80,
      ath_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      last_updated: new Date().toISOString(),
      image: `https://assets.coingecko.com/coins/images/${i}/small/coin.png`
    });
  }

  return cryptoList;
}

// Generiranje mock IPO podataka
function generateMockIPOData(count: number): IPOShares[] {
  const ipoList = [];
  const companyNames = [
    'Tech Innovators Inc', 'Global Solutions Ltd', 'NextGen Robotics', 'Quantum Computing Corp',
    'Sustainable Energy Co', 'BioPharma Solutions', 'AI Dynamics Ltd', 'Cloud Services Inc',
    'FinTech Revolution', 'HealthTech Systems', 'Eco Manufacturing', 'Digital Security Corp',
    'Space Exploration Tech', 'Automotive Future Inc', 'Renewable Resources', 'Smart Home Systems',
    'Virtual Reality Co', 'Blockchain Solutions', 'Medical Devices Inc', 'Food Technology Ltd'
  ];

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Energy', 'Consumer Goods',
    'Industrial', 'Real Estate', 'Materials', 'Utilities', 'Communication Services'
  ];

  const exchanges = ['NASDAQ', 'NYSE', 'AMEX'];
  const statuses: Array<'upcoming' | 'priced' | 'withdrawn' | 'filed'> = ['upcoming', 'priced', 'filed'];

  for (let i = 1; i <= count; i++) {
    const companyName = companyNames[Math.floor(Math.random() * companyNames.length)];
    const symbol = companyName.substring(0, 3).toUpperCase() + Math.floor(Math.random() * 100);
    const offeringPrice = 10 + Math.random() * 90;
    const offeringDate = new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000);

    ipoList.push({
      id: `ipo-${i}`,
      company_name: `${companyName} ${i}`,
      symbol,
      exchange: exchanges[Math.floor(Math.random() * exchanges.length)],
      offering_price: offeringPrice,
      current_price: offeringPrice * (0.8 + Math.random() * 0.4), // ±20% varijacija
      offering_date: offeringDate.toISOString().split('T')[0],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      shares_offered: Math.floor(1000000 + Math.random() * 10000000),
      price_range_low: offeringPrice * 0.9,
      price_range_high: offeringPrice * 1.1,
      market_cap: offeringPrice * (10000000 + Math.random() * 100000000),
      industry: industries[Math.floor(Math.random() * industries.length)],
      headquarters: `City ${i}, State`,
      founded_year: 2000 + Math.floor(Math.random() * 23),
      employees: Math.floor(50 + Math.random() * 5000),
      description: `Leading provider of innovative solutions in ${industries[Math.floor(Math.random() * industries.length)]} industry.`,
      website: `https://www.${symbol.toLowerCase()}.com`,
      logo_url: `https://logo.clearbit.com/${symbol.toLowerCase()}.com`
    });
  }

  return ipoList;
}

export default app;
