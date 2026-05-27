export interface StockRecord {
  id: string;
  ticker: string;
  name: string;
  price: number;
  volume: number;
  changePercent: number; // e.g. +2.5 or -1.2
  netChange: number;
  sector: string;
  exchange: 'NSE' | 'BSE';
  high: number;
  low: number;
}

export interface VolumeTrendPoint {
  time: string;
  volume: number;
}

export interface ExchangeStats {
  totalVolume: number;
  bullishCount: number;
  bearishCount: number;
  neutralCount: number;
  topGainerVolume: StockRecord | null;
  marketSentiment: 'Bullish' | 'Bearish' | 'Neutral';
  sentimentScore: number; // e.g., index 0-100 indicating percentage of gainers
}

export interface ScriptConfig {
  sheetName: string;
  updateIntervalMinutes: number;
  triggerHour: number;
  enableNotifications: boolean;
  notificationEmail: string;
  sortBy: 'Volume' | 'Value' | 'Change';
  sortingOrder: 'DESC' | 'ASC';
  tickerCount: number;
}
