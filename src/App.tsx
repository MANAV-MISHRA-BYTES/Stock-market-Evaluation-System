import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  generateNSEStocks,
  generateBSEStocks,
  generateVolumeTrend,
  computeStats
} from './data/stocksGenerator';
import { StockRecord } from './types';
import { MetricCard } from './components/MetricCard';
import { StockTable } from './components/StockTable';
import { PerformanceCharts } from './components/PerformanceCharts';
import { SheetsAutomationPanel } from './components/SheetsAutomationPanel';
import { AiMarketsAdvisor } from './components/AiMarketsAdvisor';
import { 
  Building2, 
  Download, 
  RefreshCw, 
  HelpCircle, 
  Database, 
  SlidersHorizontal,
  FileSpreadsheet,
  Grid3X3,
  TrendingUp,
  Award,
  BookOpen
} from 'lucide-react';

export default function App() {
  // Exchange view switch ('NSE' | 'BSE')
  const [exchange, setExchange] = useState<'NSE' | 'BSE'>('NSE');

  // Trigger state to manually shake coordinates (simulating tick feeds fluctuation)
  const [tick, setTick] = useState<number>(0);

  // Core Data Pipelines (Top 250 datasets separately generated)
  const nseStocks = useMemo(() => generateNSEStocks(), [tick]);
  const bseStocks = useMemo(() => generateBSEStocks(), [tick]);

  const activeStocks = useMemo(() => {
    return exchange === 'NSE' ? nseStocks : bseStocks;
  }, [exchange, nseStocks, bseStocks]);

  const activeStats = useMemo(() => {
    return computeStats(activeStocks);
  }, [activeStocks]);

  // Volume trends timeline points
  const volumeTrend = useMemo(() => {
    return generateVolumeTrend(exchange);
  }, [exchange]);

  // Handle row selection for AI insights
  const [selectedStock, setSelectedStock] = useState<StockRecord | null>(null);

  // Trigger randomized stock fluctuation to test the real-time updates of Looker scores
  const handleSimulateTick = () => {
    setTick(prev => prev + 1);
    setSelectedStock(null); // Clear selected item to prompt analysis of recalculated indexes
  };

  // Convert NSE or BSE 250 records list to physical downloadable .csv format for Google Sheets paste!
  const handleDownloadCSV = (ex: 'NSE' | 'BSE', data: StockRecord[]) => {
    const headers = ['Ticker', 'Company Name', 'Price (INR)', 'Volume', '% Change', 'Net Change', 'Sector', 'High', 'Low'];
    const csvContent = [
      headers.join(','),
      ...data.map(s => [
        s.ticker,
        `"${s.name.replace(/"/g, '""')}"`,
        s.price,
        s.volume,
        s.changePercent,
        s.netChange,
        `"${s.sector}"`,
        s.high,
        s.low
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${ex}_Top250_Traded_Companies.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Quick statistics
  const formattedTotalVolume = useMemo(() => {
    const vol = activeStats.totalVolume;
    if (vol >= 1000000000) {
      return `${(vol / 1000000000).toFixed(2)}B`;
    }
    return `${(vol / 1000000).toFixed(2)}M`;
  }, [activeStats.totalVolume]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-sky-500/20" id="looker-root-layout">
      
      {/* Simulation Banner: Replicating Looker Studio Toolbar Menu */}
      <div className="border-b border-slate-900 bg-slate-950 px-4 py-2 text-xs md:px-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-gradient-to-tr from-sky-500 to-blue-600 font-sans text-[11px] font-black text-slate-950">
              L
            </span>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="font-bold text-slate-200">Looker Studio Stock Dashboard Simulator</span>
              <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-sky-400 font-mono">EDITING MODE</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 font-medium">
            <span className="hover:text-slate-305 transition-colors cursor-pointer">File</span>
            <span className="hover:text-slate-305 transition-colors cursor-pointer">Edit</span>
            <span className="hover:text-slate-305 transition-colors cursor-pointer">View</span>
            <span className="hover:text-slate-305 transition-colors cursor-pointer">Insert Chart</span>
            <span className="hover:text-slate-305 transition-colors cursor-pointer">Add Control</span>
            <span className="hover:text-slate-305 transition-colors cursor-pointer">Arrange</span>
            <div className="hidden h-3.5 w-[1px] bg-slate-800 md:block" />
            <div className="flex items-center gap-1.5 text-indigo-400">
              <Database className="h-3 w-3" />
              <span>Pipeline: Connected to Google Sheets</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container Wrapper */}
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8 space-y-6">
        
        {/* Header Block with Title & Primary Controls */}
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between" id="looker-header-block">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded bg-sky-500/10 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400 border border-sky-500/20">
                Looker Studio Pipeline
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] text-slate-500 font-mono">Synced on schedule</span>
            </div>
            <h1 className="font-sans text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              Stock Market Evaluation System
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl font-medium">
              A high-precision design audit representing the final Looker Report layout. Powered by real structured Google Sheets pipelines compiling NSE and BSE liquid trade volumes.
            </p>
          </div>

          {/* Quick-Utility Operations (Simulated actions) */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Download dataset */}
            <button
              onClick={() => handleDownloadCSV(exchange, activeStocks)}
              id="btn-download-sheets-csv"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white hover:border-slate-700 transition-all cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export top 250 .CSV</span>
            </button>

            {/* Price change fluctuation simulator */}
            <button
              onClick={handleSimulateTick}
              id="btn-refresh-feed"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white hover:border-slate-700 transition-all cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Simulate Fluctuation</span>
            </button>
          </div>
        </header>

        {/* Dynamic Controls Navigation: Switch View Tab system */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-900 bg-slate-950 p-3 sm:flex-row sm:items-center sm:justify-between" id="looker-view-controls">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-bold uppercase tracking-wider pl-1">
            <SlidersHorizontal className="h-4 w-4 text-sky-400" />
            <span>Active Dataset Pipeline:</span>
          </div>

          <div className="flex rounded-lg bg-slate-900 p-1 border border-slate-850">
            {/* NSE Tab */}
            <button
              onClick={() => {
                setExchange('NSE');
                setSelectedStock(null);
              }}
              id="btn-toggle-nse"
              className={`flex items-center gap-2 rounded-md px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                exchange === 'NSE'
                  ? 'bg-sky-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>National Stock Exchange (NSE)</span>
            </button>

            {/* BSE Tab */}
            <button
              onClick={() => {
                setExchange('BSE');
                setSelectedStock(null);
              }}
              id="btn-toggle-bse"
              className={`flex items-center gap-2 rounded-md px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                exchange === 'BSE'
                  ? 'bg-sky-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Bombay Stock Exchange (BSE)</span>
            </button>
          </div>
        </div>

        {/* Scorecard Visualizers Layout */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" id="scores-section">
          {/* scorecard: Total Volume */}
          <MetricCard
            title="Total Market Volume"
            value={formattedTotalVolume}
            subtitle={`Integrated top 250 rows compiled`}
            tendency={exchange === 'NSE' ? 'up' : 'neutral'}
            tendencyLabel={exchange === 'NSE' ? '+12.4% Vol Increase' : 'Flat Trade Line'}
            icon={GRIDIcon}
            iconColorClass="text-sky-400"
          />

          {/* scorecard: Sentiment */}
          <MetricCard
            title="Market Sentiment Breadth"
            value={activeStats.marketSentiment}
            subtitle={`${activeStats.bullishCount} Gainers vs ${activeStats.bearishCount} Losers`}
            tendency={activeStats.sentimentScore > 50 ? 'up' : 'down'}
            tendencyLabel={`${activeStats.sentimentScore}% Gain Ratio`}
            icon={TRENDIcon}
            iconColorClass={activeStats.sentimentScore > 50 ? 'text-emerald-400' : 'text-rose-400'}
          />

          {/* scorecard: Top Active Gainer */}
          <MetricCard
            title="Top Active Gainer (by Vol)"
            value={activeStats.topGainerVolume?.ticker.split(':')[1] || 'N/A'}
            subtitle={`${activeStats.topGainerVolume?.name.substring(0, 22)}...`}
            tendency="up"
            tendencyLabel={`+${activeStats.topGainerVolume?.changePercent}% Change`}
            icon={AWARDIcon}
            iconColorClass="text-indigo-400"
          />
        </section>

        {/* Performance Charts Section */}
        <PerformanceCharts
          topTenStocks={activeStocks}
          volumeTrend={volumeTrend}
          exchange={exchange}
        />

        {/* Split Section: Table Dataset Grid (7 cols) + AI Coach Sidebar (5 cols) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" id="looker-dataset-split-pane">
          {/* Main Sortable Table View */}
          <div className="col-span-1 lg:col-span-8 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 pl-1">
                <Grid3X3 className="h-4.5 w-4.5 text-slate-400" />
                <h3 className="font-sans text-base font-semibold text-white">Main Sortable Data Pipeline Rows</h3>
              </div>
              <span className="text-xs font-mono text-slate-500 font-semibold uppercase bg-slate-950 px-2 py-0.5 rounded border border-slate-900">
                NSE:RELIANCE & BOM:500XXX Standard Formats
              </span>
            </div>
            <StockTable
              stocks={activeStocks}
              onSelectStock={(stock) => setSelectedStock(stock)}
              selectedStockId={selectedStock?.id}
            />
          </div>

          {/* Advisor Sidebar Panel */}
          <div className="col-span-1 lg:col-span-4 h-full">
            <AiMarketsAdvisor
              selectedStock={selectedStock}
              exchange={exchange}
              stats={activeStats}
            />
          </div>
        </div>

        {/* Roadmap Part 2 Section: Google Sheets Automation Builder */}
        <div className="border-t border-slate-900 pt-8" id="sheets-automation-section">
          <div className="mb-4 space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-400 border border-emerald-500/20">
                Automated Trigger Roadmap
              </span>
              <BookOpen className="h-4 w-4 text-emerald-400" />
              <span className="text-slate-200 font-bold font-sans text-sm">Dashboard Engineering (Part 2)</span>
            </div>
            <h2 className="font-sans text-xl font-extrabold text-white">Google Sheets Pipeline Integration & Automation</h2>
            <p className="text-xs text-slate-400 max-w-3xl">
              Construct customized, lightweight Google Apps Script macros configured directly to your sheet dimensions. Installs automate cron triggers to refresh data via the GOOGLEFINANCE engine.
            </p>
          </div>

          <SheetsAutomationPanel exchange={exchange} />
        </div>

      </div>

      {/* Footer System Credits */}
      <footer className="mt-16 border-t border-slate-900 bg-slate-950/60 py-8 text-center text-xs text-slate-600">
        <div className="mx-auto max-w-7xl px-4 space-y-2">
          <p className="font-medium">© 2026 Stock Market Evaluation System | Styled in Dark Looker Theme</p>
          <p className="font-mono text-[10px] text-slate-700">Connected Endpoint: {window.location.host}</p>
        </div>
      </footer>
    </div>
  );
}

// Inline constant icon mapping to conform to strict imports rules
const GRIDIcon = Grid3X3;
const TRENDIcon = TrendingUp;
const AWARDIcon = Award;
