import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StockRecord, ExchangeStats } from '../types';
import { Sparkles, Send, Brain, Eye, HelpCircle, FileSpreadsheet, Loader2 } from 'lucide-react';

interface AiMarketsAdvisorProps {
  selectedStock: StockRecord | null;
  exchange: 'NSE' | 'BSE';
  stats: ExchangeStats;
}

export function AiMarketsAdvisor({ selectedStock, exchange, stats }: AiMarketsAdvisorProps) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<'welcome' | 'stock' | 'market' | 'looker'>('welcome');

  // Trigger automatic stock analysis on row select!
  useEffect(() => {
    if (selectedStock) {
      handleStockAnalysis(selectedStock);
    }
  }, [selectedStock]);

  const handleStockAnalysis = async (stock: StockRecord) => {
    setLoading(true);
    setActiveMode('stock');
    try {
      const res = await fetch('/api/gemini/stock-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyze_stock',
          stockData: stock,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setResponse(data.report);
      }
    } catch (e) {
      console.error(e);
      setResponse('Failed to contact stock analyst engine. Please verify connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarketReport = async () => {
    setLoading(true);
    setActiveMode('market');
    try {
      const res = await fetch('/api/gemini/stock-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'market_report',
          stockData: {
            exchange,
            totalVolume: stats.totalVolume,
            sentimentScore: stats.sentimentScore,
            marketSentiment: stats.marketSentiment,
            topGainer: stats.topGainerVolume,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setResponse(data.report);
      }
    } catch (e) {
      console.error(e);
      setResponse('Failed to fetch market breadth summary.');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomQuerySubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setActiveMode('looker');
    const enteredQuery = query;
    setQuery('');
    try {
      const res = await fetch('/api/gemini/stock-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'custom_query',
          query: enteredQuery,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setResponse(data.report);
      }
    } catch (e) {
      console.error(e);
      setResponse('Unable to retrieve Looker Studio advisor advice.');
    } finally {
      setLoading(false);
    }
  };

  // Safe and clean custom Markdown compiler to beautiful HTML JSX
  const parseMarkdown = (rawText: string) => {
    if (!rawText) return null;
    return rawText.split('\n').map((line, idx) => {
      // Headers ###
      if (line.startsWith('### ')) {
        return (
          <h4 key={idx} className="text-sm font-bold text-white uppercase tracking-wider mb-2 mt-4 text-sky-400">
            {line.replace('### ', '')}
          </h4>
        );
      }
      // Headers ####
      if (line.startsWith('#### ')) {
        return (
          <h5 key={idx} className="text-xs font-bold text-slate-200 uppercase tracking-widest mb-1.5 mt-3">
            {line.replace('#### ', '')}
          </h5>
        );
      }
      // Headers ##
      if (line.startsWith('## ')) {
        return (
          <h3 key={idx} className="text-base font-bold text-white mb-2.5 mt-4 border-b border-slate-800 pb-1">
            {line.replace('## ', '')}
          </h3>
        );
      }
      // Bullet lists
      if (line.startsWith('* ') || line.startsWith('- ')) {
        const cleanContent = line.replace(/^\* |^- /, '');
        return (
          <li key={idx} className="ml-4 list-disc text-slate-300 text-xs mb-1">
            {renderBoldText(cleanContent)}
          </li>
        );
      }
      // Numbered lists
      const listMatch = line.match(/^\d+\.\s(.*)/);
      if (listMatch) {
        return (
          <li key={idx} className="ml-4 list-decimal text-slate-300 text-xs mb-1">
            {renderBoldText(listMatch[1])}
          </li>
        );
      }
      // Standard Paragraph
      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }
      return (
        <p key={idx} className="text-slate-300 text-xs leading-relaxed mb-2">
          {renderBoldText(line)}
        </p>
      );
    });
  };

  // Sub-helper to process bold markers **text** inside bullet lines
  const renderBoldText = (text: string) => {
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-sky-250 bg-slate-950/20 px-0.5 rounded">{part}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md" id="ai-advisor-panel">
      {/* Title block */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-4">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-sky-400 animate-pulse" />
          <div>
            <h4 className="font-sans text-sm font-bold text-white">Looker Studio AI Architect Coach</h4>
            <p className="text-[10px] text-slate-500">Continuous model advisory on pipelines and trends</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 rounded-full px-2.5 py-0.5 text-[9px] font-bold text-sky-400">
          <Sparkles className="h-3 w-3" />
          <span>GEMINI 3.5</span>
        </div>
      </div>

      {/* Recommended shortcut buttons */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {/* Market overview audit */}
        <button
          onClick={handleMarketReport}
          id="btn-report-market"
          className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 hover:bg-slate-900 py-2 px-3 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <Sparkles className="h-3 w-3 text-sky-400" />
          <span>General Market Brief</span>
        </button>

        {/* Selected asset insight */}
        <button
          onClick={() => selectedStock && handleStockAnalysis(selectedStock)}
          disabled={!selectedStock}
          id="btn-report-selected-stock"
          className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 hover:bg-slate-900 py-2 px-3 text-xs text-slate-300 hover:text-white disabled:pointer-events-none disabled:opacity-40 transition-all cursor-pointer"
        >
          <Eye className="h-3 w-3 text-indigo-400" />
          <span className="truncate">
            {selectedStock ? `Analyze ${selectedStock.ticker.split(':')[1]}` : 'Row Detail (Select Row)'}
          </span>
        </button>
      </div>

      {/* Main Response workspace */}
      <div className="flex-1 min-h-[180px] rounded-lg border border-slate-850 bg-slate-950/60 p-4 overflow-y-auto mb-4 custom-scrollbar">
        {loading ? (
          <div className="flex flex-col h-full items-center justify-center gap-3 py-10 text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin text-sky-400" />
            <p className="text-xs font-mono">Consolidating metadata...</p>
          </div>
        ) : (
          <div className="prose prose-invert prose-xs">
            {response ? (
              parseMarkdown(response)
            ) : (
              <div className="flex flex-col h-full justify-center items-center py-6 text-center text-slate-555">
                <HelpCircle className="h-9 w-9 text-slate-700 mb-2" />
                <p className="font-bold text-slate-400 text-xs">Awaiting Analysis Directive</p>
                <div className="text-[11px] text-slate-500 max-w-xs mt-1 space-y-1">
                  <p>● Select a stock in the main table to activate quick diagnostic insights.</p>
                  <p>● Ask a question about Looker Studio, GOOGLEFINANCE formatting, or Apps Script triggers using the input below.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Query Input Section */}
      <form onSubmit={handleCustomQuerySubmit} className="flex gap-2">
        <input
          type="text"
          placeholder="Ask about Looker filters, scripts or formulas..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          id="ai-coach-search-input"
          className="flex-1 rounded-lg border border-slate-800 bg-slate-950/90 py-2 px-3 text-xs text-white placeholder-slate-500 outline-none focus:border-sky-500 focus:bg-slate-950 transition-all"
        />
        <button
          type="submit"
          disabled={!query.trim() || loading}
          id="btn-submit-ai-query"
          className="rounded-lg bg-sky-500 p-2 text-slate-950 hover:bg-sky-400 disabled:opacity-40 transition-all cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
