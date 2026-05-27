import { StockRecord, VolumeTrendPoint, ExchangeStats } from '../types';

// Top well-known Indian companies for NSE
const NSE_HEAVYWEIGHTS = [
  { ticker: 'RELIANCE', name: 'Reliance Industries Ltd.', price: 2450.50, sector: 'Energy', volume: 8950000 },
  { ticker: 'TCS', name: 'Tata Consultancy Services Ltd.', price: 3820.75, sector: 'Technology', volume: 4200000 },
  { ticker: 'HDFCBANK', name: 'HDFC Bank Ltd.', price: 1610.20, sector: 'Financial Services', volume: 15400000 },
  { ticker: 'INFY', name: 'Infosys Ltd.', price: 1480.90, sector: 'Technology', volume: 6800000 },
  { ticker: 'ICICIBANK', name: 'ICICI Bank Ltd.', price: 1120.40, sector: 'Financial Services', volume: 12100000 },
  { ticker: 'BHARTIARTL', name: 'Bharti Airtel Ltd.', price: 1340.15, sector: 'Telecommunication', volume: 5400000 },
  { ticker: 'SBIN', name: 'State Bank of India', price: 810.60, sector: 'Financial Services', volume: 18900000 },
  { ticker: 'ITC', name: 'ITC Ltd.', price: 430.25, sector: 'FMCG', volume: 14200000 },
  { ticker: 'HINDUNILVR', name: 'Hindustan Unilever Ltd.', price: 2340.80, sector: 'FMCG', volume: 2100000 },
  { ticker: 'LT', name: 'Larsen & Toubro Ltd.', price: 3450.00, sector: 'Construction', volume: 1900000 },
  { ticker: 'BAJFINANCE', name: 'Bajaj Finance Ltd.', price: 6780.50, sector: 'Financial Services', volume: 1500000 },
  { ticker: 'AXISBANK', name: 'Axis Bank Ltd.', price: 1150.30, sector: 'Financial Services', volume: 8200000 },
  { ticker: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd.', price: 1560.40, sector: 'Healthcare', volume: 2900000 },
  { ticker: 'NTPC', name: 'NTPC Ltd.', price: 375.10, sector: 'Utilities', volume: 11500000 },
  { ticker: 'ONGC', name: 'Oil & Natural Gas Corp Ltd.', price: 275.40, sector: 'Energy', volume: 13900000 },
  { ticker: 'TATAMOTORS', name: 'Tata Motors Ltd.', price: 940.85, sector: 'Automobiles', volume: 10400000 },
  { ticker: 'COALINDIA', name: 'Coal India Ltd.', price: 462.30, sector: 'Energy', volume: 7600000 },
  { ticker: 'ADANIENT', name: 'Adani Enterprises Ltd.', price: 3120.40, sector: 'Energy', volume: 4800000 },
  { ticker: 'MARUTI', name: 'Maruti Suzuki India Ltd.', price: 12400.00, sector: 'Automobiles', volume: 600000 },
  { ticker: 'JSWSTEEL', name: 'JSW Steel Ltd.', price: 890.35, sector: 'Materials & Metals', volume: 3400000 },
  { ticker: 'POWERGRID', name: 'Power Grid Corp of India Ltd.', price: 310.15, sector: 'Utilities', volume: 8900000 },
  { ticker: 'WIPRO', name: 'Wipro Ltd.', price: 470.80, sector: 'Technology', volume: 5500000 },
  { ticker: 'TITAN', name: 'Titan Company Ltd.', price: 3250.60, sector: 'Consumer Goods', volume: 1100000 },
  { ticker: 'M&M', name: 'Mahindra & Mahindra Ltd.', price: 2310.10, sector: 'Automobiles', volume: 4100000 },
  { ticker: 'ULTRACEMCO', name: 'UltraTech Cement Ltd.', price: 9800.00, sector: 'Construction', volume: 450000 },
];

// Top well-known Indian companies for BSE (using their BSE short designations and BOM ID mapping)
const BSE_HEAVYWEIGHTS = [
  { code: '500325', name: 'Reliance Industries Ltd.', price: 2452.10, sector: 'Energy', volume: 810000 },
  { code: '532540', name: 'Tata Consultancy Services Ltd.', price: 3822.00, sector: 'Technology', volume: 380000 },
  { code: '500180', name: 'HDFC Bank Ltd.', price: 1610.50, sector: 'Financial Services', volume: 1240000 },
  { code: '500209', name: 'Infosys Ltd.', price: 1481.50, sector: 'Technology', volume: 580000 },
  { code: '532174', name: 'ICICI Bank Ltd.', price: 1121.10, sector: 'Financial Services', volume: 980000 },
  { code: '532454', name: 'Bharti Airtel Ltd.', price: 1339.80, sector: 'Telecommunication', volume: 490000 },
  { code: '500112', name: 'State Bank of India', price: 810.90, sector: 'Financial Services', volume: 1620000 },
  { code: '500875', name: 'ITC Ltd.', price: 430.50, sector: 'FMCG', volume: 1180000 },
  { code: '500696', name: 'Hindustan Unilever Ltd.', price: 2341.20, sector: 'FMCG', volume: 180000 },
  { code: '500510', name: 'Larsen & Toubro Ltd.', price: 3451.15, sector: 'Construction', volume: 160000 },
  { code: '500034', name: 'Bajaj Finance Ltd.', price: 6782.00, sector: 'Financial Services', volume: 120000 },
  { code: '532215', name: 'Axis Bank Ltd.', price: 1150.95, sector: 'Financial Services', volume: 740000 },
  { code: '524715', name: 'Sun Pharmaceutical Ltd.', price: 1561.20, sector: 'Healthcare', volume: 240000 },
  { code: '532555', name: 'NTPC Ltd.', price: 375.30, sector: 'Utilities', volume: 920000 },
  { code: '500312', name: 'Oil & Natural Gas Corp Ltd.', price: 275.60, sector: 'Energy', volume: 1120000 },
  { code: '500570', name: 'Tata Motors Ltd.', price: 941.20, sector: 'Automobiles', volume: 890000 },
  { code: '533278', name: 'Coal India Ltd.', price: 462.45, sector: 'Energy', volume: 680000 },
  { code: '512599', name: 'Adani Enterprises Ltd.', price: 3121.80, sector: 'Energy', volume: 410000 },
  { code: '500520', name: 'Maruti Suzuki India Ltd.', price: 12401.50, sector: 'Automobiles', volume: 51000 },
  { code: '500228', name: 'JSW Steel Ltd.', price: 890.60, sector: 'Materials & Metals', volume: 290000 },
  { code: '532898', name: 'Power Grid Corp of India Ltd.', price: 310.35, sector: 'Utilities', volume: 720000 },
  { code: '507685', name: 'Wipro Ltd.', price: 470.90, sector: 'Technology', volume: 490000 },
  { code: '500085', name: 'Titan Company Ltd.', price: 3251.20, sector: 'Consumer Goods', volume: 98000 },
  { code: '500520', name: 'Mahindra & Mahindra Ltd.', price: 2311.40, sector: 'Automobiles', volume: 360000 },
  { code: '532538', name: 'UltraTech Cement Ltd.', price: 9801.00, sector: 'Construction', volume: 390000 },
];

const SECTORS = [
  'Energy',
  'Technology',
  'Financial Services',
  'Healthcare',
  'Automobiles',
  'Materials & Metals',
  'FMCG',
  'Utilities',
  'Telecommunication',
  'Construction',
];

const SECTOR_COMPANIES: Record<string, string[]> = {
  Energy: ['Petro', 'Gas', 'Power', 'Energy', 'Solar', 'Grid', 'Refinery', 'Oil', 'Fuel'],
  Technology: ['Systems', 'Tech', 'Digital', 'Software', 'Solutions', 'Global', 'Infotech', 'Consulting'],
  'Financial Services': ['Bank', 'Finance', 'Capital', 'Venture', 'Securities', 'Wealth', 'Holdings', 'Credit'],
  Healthcare: ['Pharma', 'Bio', 'Laboratories', 'Healthcare', 'Remedies', 'LifeSciences', 'Therapeutics'],
  Automobiles: ['Motors', 'Auto', 'Tyres', 'Automotive', 'Vehicles', 'Components', 'Gears'],
  'Materials & Metals': ['Steel', 'Chemicals', 'Cement', 'Aluminium', 'Metals', 'Industries', 'Mining'],
  FMCG: ['Foods', 'Consumer', 'Breweries', 'Industries', 'Agro', 'Beverages', 'Organics'],
  Utilities: ['Power', 'Water', 'Gas', 'Infrastructure', 'Grid', 'Transmission'],
  Telecommunication: ['Telecom', 'Airtel', 'Communications', 'Networks', 'Optics', 'Cellular'],
  Construction: ['Infra', 'Builders', 'Cement', 'Developers', 'Projects', 'Housing', 'Engineering'],
};

// Seeded pseudorandom generator to keep results consistent for static pipelines
function createSeededRandom(seed: number) {
  return function() {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };
}

export function generateNSEStocks(): StockRecord[] {
  const dataset: StockRecord[] = [];
  const rand = createSeededRandom(42);

  // Add primary high volume heavyweights
  NSE_HEAVYWEIGHTS.forEach((item, index) => {
    // Generate realistic daily change percentages between -6% and +6%
    const changePercent = parseFloat(((rand() * 12) - 6).toFixed(2));
    const netChange = parseFloat(((item.price * (changePercent / 100))).toFixed(2));
    
    dataset.push({
      id: `NSE-${index}`,
      ticker: `NSE:${item.ticker}`,
      name: item.name,
      price: item.price,
      volume: item.volume,
      changePercent,
      netChange,
      sector: item.sector,
      exchange: 'NSE',
      high: parseFloat((item.price * (1 + Math.max(0, changePercent) / 100 + rand() * 0.015)).toFixed(2)),
      low: parseFloat((item.price * (1 + Math.min(0, changePercent) / 100 - rand() * 0.015)).toFixed(2)),
    });
  });

  // Generate the rest up to 250
  const existingTickers = new Set(NSE_HEAVYWEIGHTS.map(h => h.ticker));
  let count = dataset.length;

  const prefixes = ['TATA', 'ADANI', 'RELIANCE', 'BIRLA', 'HDFC', 'JSW', 'BAJAJ', 'MAHINDRA', 'JINDAL', 'GMR', 'VEDANTA', 'GODREJ', 'KOTAK', 'MUTHOOT', 'ASHOK', 'STERLITE'];
  const suffixes = ['INDUSTRIES', 'HOLDINGS', 'ENTERPRISES', 'INFRA', 'POWER', 'GLOBAL', 'METALS', 'AGRO', 'PHARMA', 'FIN', 'LABS', 'TEXTILES', 'ESTATES', 'LOGISTICS'];

  while (count < 250) {
    const sector = SECTORS[Math.floor(rand() * SECTORS.length)];
    const listWords = SECTOR_COMPANIES[sector];
    const prefix = prefixes[Math.floor(rand() * prefixes.length)];
    const word = listWords[Math.floor(rand() * listWords.length)];
    const suffix = suffixes[Math.floor(rand() * suffixes.length)];

    let cleanTickerName = `${prefix.substring(0, 4)}${word.substring(0, 4)}`.toUpperCase();
    if (existingTickers.has(cleanTickerName) || cleanTickerName.length < 3) {
      cleanTickerName = `${prefix.substring(0, 3)}${suffix.substring(0, 3)}${count}`.toUpperCase();
    }
    existingTickers.add(cleanTickerName);
    
    const companyName = `${prefix} ${word} ${suffix} LTD.`;
    const price = parseFloat((rand() * 3200 + 10).toFixed(2));
    // Volumes decreasing as index increases to simulate realistic decreasing trade volumes (top 250)
    const volume = Math.floor((15000000 * Math.pow(0.985, count)) + (rand() * 100000));
    const changePercent = parseFloat(((rand() * 10) - 5).toFixed(2));
    const netChange = parseFloat(((price * (changePercent / 100))).toFixed(2));

    dataset.push({
      id: `NSE-${count}`,
      ticker: `NSE:${cleanTickerName}`,
      name: companyName,
      price,
      volume,
      changePercent,
      netChange,
      sector,
      exchange: 'NSE',
      high: parseFloat((price * (1 + Math.max(0, changePercent) / 100 + rand() * 0.015)).toFixed(2)),
      low: parseFloat((price * (1 + Math.min(0, changePercent) / 100 - rand() * 0.015)).toFixed(2)),
    });

    count++;
  }

  // Ensure it's sorted by volume descending as requested (default sort to Volume descending)
  return dataset.sort((a, b) => b.volume - a.volume);
}

export function generateBSEStocks(): StockRecord[] {
  const dataset: StockRecord[] = [];
  const rand = createSeededRandom(67); // Different seed for BSE data pipelines

  // Add primary high volume heavyweights
  BSE_HEAVYWEIGHTS.forEach((item, index) => {
    const changePercent = parseFloat(((rand() * 11) - 5.5).toFixed(2));
    const netChange = parseFloat(((item.price * (changePercent / 100))).toFixed(2));
    
    dataset.push({
      id: `BSE-${index}`,
      ticker: `BOM:${item.code}`,
      name: item.name,
      price: item.price,
      volume: item.volume,
      changePercent,
      netChange,
      sector: item.sector,
      exchange: 'BSE',
      high: parseFloat((item.price * (1 + Math.max(0, changePercent) / 100 + rand() * 0.012)).toFixed(2)),
      low: parseFloat((item.price * (1 + Math.min(0, changePercent) / 100 - rand() * 0.012)).toFixed(2)),
    });
  });

  // Generate remainder up to 250
  let count = dataset.length;
  const existingCodes = new Set(BSE_HEAVYWEIGHTS.map(h => h.code));

  const prefixes = ['HIND', 'TATA', 'CHOLA', 'RELIANCE', 'PUNJAB', 'BIRLA', 'HDFC', 'CENTURY', 'JINDAL', 'APOLLO', 'SHREE', 'GUJARAT', 'MAHARASHTRA', 'MUTHOOT', 'AMBUJA', 'BERGER'];
  const suffixes = ['PHARMA', 'VRE', 'ENG', 'FINANCE', 'TEXT', 'IND', 'CHEM', 'METALS', 'REALTY', 'AUTO', 'ELECTRIC', 'AGRO', 'HOTELS', 'CEMENT'];

  while (count < 250) {
    const sector = SECTORS[Math.floor(rand() * SECTORS.length)];
    const listWords = SECTOR_COMPANIES[sector];
    const prefix = prefixes[Math.floor(rand() * prefixes.length)];
    const word = listWords[Math.floor(rand() * listWords.length)];
    const suffix = suffixes[Math.floor(rand() * suffixes.length)];

    let bseCodeNum = Math.floor(500000 + (rand() * 99999)).toString();
    while (existingCodes.has(bseCodeNum)) {
      bseCodeNum = Math.floor(500000 + (rand() * 99999)).toString();
    }
    existingCodes.add(bseCodeNum);

    const companyName = `${prefix} ${word} ${suffix} LTD.`;
    const price = parseFloat((rand() * 2900 + 8).toFixed(2));
    // BSE volumes generally lesser than NSE in real-world liquid volume numbers but still high sequence
    const volume = Math.floor((4000000 * Math.pow(0.982, count)) + (rand() * 25000));
    const changePercent = parseFloat(((rand() * 9) - 4.5).toFixed(2));
    const netChange = parseFloat(((price * (changePercent / 100))).toFixed(2));

    dataset.push({
      id: `BSE-${count}`,
      ticker: `BOM:${bseCodeNum}`,
      name: companyName,
      price,
      volume,
      changePercent,
      netChange,
      sector,
      exchange: 'BSE',
      high: parseFloat((price * (1 + Math.max(0, changePercent) / 100 + rand() * 0.013)).toFixed(2)),
      low: parseFloat((price * (1 + Math.min(0, changePercent) / 100 - rand() * 0.013)).toFixed(2)),
    });

    count++;
  }

  // Ensure it's sorted by volume descending
  return dataset.sort((a, b) => b.volume - a.volume);
}

// Generate volume trends over 12 hours for time series comparison charts
export function generateVolumeTrend(exchange: 'NSE' | 'BSE'): VolumeTrendPoint[] {
  const points: VolumeTrendPoint[] = [];
  const hours = [
    '09:15 AM', '10:00 AM', '10:45 AM', '11:30 AM', '12:15 PM', 
    '01:00 PM', '01:45 PM', '02:30 PM', '03:15 PM', '03:30 PM'
  ];
  const rand = exchange === 'NSE' ? createSeededRandom(100) : createSeededRandom(200);
  const baseFactor = exchange === 'NSE' ? 12.5 : 3.8; // scaling factor in millions

  hours.forEach((time, index) => {
    // Dynamic patterns showing high relative volumes during morning opens and market closes
    let volumeMultiplier = 1.0;
    if (index === 0 || index === 1) volumeMultiplier = 1.6; // Market morning open surge
    if (index === hours.length - 1 || index === hours.length - 2) volumeMultiplier = 1.9; // Market close trades rush
    if (index === 4 || index === 5) volumeMultiplier = 0.7; // Mid-day lunch lull

    const volumeValue = parseFloat(((baseFactor * volumeMultiplier) + (rand() * 2.5)).toFixed(2)); // in Millions of shares Traded
    points.push({
      time,
      volume: volumeValue,
    });
  });

  return points;
}

export function computeStats(stocks: StockRecord[]): ExchangeStats {
  const totalVolume = stocks.reduce((sum, item) => sum + item.volume, 0);
  let bullishCount = 0;
  let bearishCount = 0;
  let neutralCount = 0;

  stocks.forEach(stock => {
    if (stock.changePercent > 0.05) bullishCount++;
    else if (stock.changePercent < -0.05) bearishCount++;
    else neutralCount++;
  });

  // Top Gainer by volume
  // Get top 10 stocks by volume, and pick the one with highest positive changePercent (this replicates finding "Top Gainer from highest active traders")
  const highVolumeStocks = [...stocks].slice(0, 50);
  let topGainer: StockRecord | null = null;
  let bestPct = -Infinity;
  highVolumeStocks.forEach(stock => {
    if (stock.changePercent > bestPct) {
      bestPct = stock.changePercent;
      topGainer = stock;
    }
  });

  if (!topGainer && stocks.length > 0) {
    topGainer = stocks[0];
  }

  const sentimentScore = parseFloat(((bullishCount / (bullishCount + bearishCount || 1)) * 100).toFixed(0));
  let marketSentiment: 'Bullish' | 'Bearish' | 'Neutral' = 'Neutral';
  if (sentimentScore > 55) marketSentiment = 'Bullish';
  else if (sentimentScore < 45) marketSentiment = 'Bearish';

  return {
    totalVolume,
    bullishCount,
    bearishCount,
    neutralCount,
    topGainerVolume: topGainer,
    marketSentiment,
    sentimentScore
  };
}
