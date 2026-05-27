import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StockRecord } from '../types';
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, Eye } from 'lucide-react';

interface StockTableProps {
  stocks: StockRecord[];
  onSelectStock: (stock: StockRecord) => void;
  selectedStockId?: string;
}

type SortField = 'ticker' | 'name' | 'price' | 'volume' | 'changePercent';
type SortOrder = 'asc' | 'desc';

export function StockTable({ stocks, onSelectStock, selectedStockId }: StockTableProps) {
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [priceRange, setPriceRange] = useState('All');
  const [volumeFilter, setVolumeFilter] = useState('All');

  // Sorting
  const [sortField, setSortField] = useState<SortField>('volume');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Derive distinct sectors for filter dropdown
  const sectors = useMemo(() => {
    const list = new Set(stocks.map((s) => s.sector));
    return ['All', ...Array.from(list).sort()];
  }, [stocks]);

  // Handle Sort Toggle
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc'); // Default to descending for numbers, but general standard
    }
    setCurrentPage(1); // Reset page to 1
  };

  // Filter and Sort Data
  const processedStocks = useMemo(() => {
    let result = [...stocks];

    // search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          s.ticker.toLowerCase().includes(term)
      );
    }

    // sector filter
    if (sectorFilter !== 'All') {
      result = result.filter((s) => s.sector === sectorFilter);
    }

    // price filter
    if (priceRange !== 'All') {
      result = result.filter((s) => {
        if (priceRange === 'under-500') return s.price < 500;
        if (priceRange === '500-1500') return s.price >= 500 && s.price <= 1500;
        if (priceRange === '1500-3000') return s.price > 1500 && s.price <= 3000;
        if (priceRange === 'over-3000') return s.price > 3000;
        return true;
      });
    }

    // volume filter
    if (volumeFilter !== 'All') {
      result = result.filter((s) => {
        if (volumeFilter === 'heavy') return s.volume >= 5000000;
        if (volumeFilter === 'medium') return s.volume >= 1000000 && s.volume < 5000000;
        if (volumeFilter === 'regular') return s.volume < 1000000;
        return true;
      });
    }

    // sort execution
    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        // Numbers
        return sortOrder === 'asc'
          ? (valA as number) - (valB as number)
          : (valB as number) - (valA as number);
      }
    });

    return result;
  }, [stocks, searchTerm, sectorFilter, priceRange, volumeFilter, sortField, sortOrder]);

  // Paginated partition
  const totalPages = Math.ceil(processedStocks.length / itemsPerPage) || 1;
  const paginatedStocks = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processedStocks.slice(start, start + itemsPerPage);
  }, [processedStocks, currentPage]);

  const changePage = (val: number) => {
    const newPage = currentPage + val;
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Inline column sort helper
  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 h-3 w-3 text-slate-500 hover:text-slate-300 inline" />;
    }
    return (
      <span className="ml-1 text-sky-400 text-xs inline">
        {sortOrder === 'asc' ? '▲' : '▼'}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-4" id="looker-main-table-container">
      {/* Top filter section (Simulates top filters bar in Looker Studio) */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:grid-cols-2 md:grid-cols-4">
        {/* Keyword search input */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search Ticker / Company..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            id="table-search-input"
            className="w-full rounded-lg border border-slate-800 bg-slate-950/70 py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 outline-none transition-all duration-200 focus:border-sky-500 focus:bg-slate-950"
          />
        </div>

        {/* Sector dropdown list control */}
        <div className="relative">
          <select
            value={sectorFilter}
            onChange={(e) => {
              setSectorFilter(e.target.value);
              setCurrentPage(1);
            }}
            id="filter-sector-dropdown"
            className="w-full rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-300 outline-none transition-all duration-200 focus:border-sky-500 cursor-pointer appearance-none"
          >
            <option value="All">Sector: All Categories</option>
            {sectors.filter(s => s !== 'All').map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Price range selector */}
        <div className="relative">
          <select
            value={priceRange}
            onChange={(e) => {
              setPriceRange(e.target.value);
              setCurrentPage(1);
            }}
            id="filter-price-dropdown"
            className="w-full rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-300 outline-none transition-all duration-200 focus:border-sky-500 cursor-pointer appearance-none"
          >
            <option value="All">Price: All Sizes</option>
            <option value="under-500">Penny / Mid Cap (&lt; ₹500)</option>
            <option value="500-1500">Medium Valuation (₹500 - ₹1500)</option>
            <option value="1500-3000">High Valuation (₹1500 - ₹3000)</option>
            <option value="over-3000">Heavyweight (&gt; ₹3000)</option>
          </select>
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Trade volumes category */}
        <div className="relative">
          <select
            value={volumeFilter}
            onChange={(e) => {
              setVolumeFilter(e.target.value);
              setCurrentPage(1);
            }}
            id="filter-volume-dropdown"
            className="w-full rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-300 outline-none transition-all duration-200 focus:border-sky-500 cursor-pointer appearance-none"
          >
            <option value="All">Volume: All Shares</option>
            <option value="heavy">Highly Active (&gt; 5M Shares)</option>
            <option value="medium">Medium Vol (1M - 5M Shares)</option>
            <option value="regular">Standard Vol (&lt; 1M Shares)</option>
          </select>
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      {/* Main Table view */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/30">
        <table className="w-full border-collapse text-left text-sm text-slate-200">
          <thead className="bg-slate-950 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-5 py-3.5 cursor-pointer hover:bg-slate-900 transition-colors" onClick={() => handleSort('ticker')} id="th-ticker">
                Ticker <SortIndicator field="ticker" />
              </th>
              <th className="px-5 py-3.5 cursor-pointer hover:bg-slate-900 transition-colors" onClick={() => handleSort('name')} id="th-name">
                Company Name <SortIndicator field="name" />
              </th>
              <th className="px-5 py-3.5 text-right cursor-pointer hover:bg-slate-900 transition-colors" onClick={() => handleSort('price')} id="th-price">
                Current Price <SortIndicator field="price" />
              </th>
              <th className="px-5 py-3.5 text-right cursor-pointer hover:bg-slate-900 transition-colors" onClick={() => handleSort('volume')} id="th-volume">
                Volume <SortIndicator field="volume" />
              </th>
              <th className="px-5 py-3.5 text-right cursor-pointer hover:bg-slate-900 transition-colors" onClick={() => handleSort('changePercent')} id="th-changePercent">
                % Change <SortIndicator field="changePercent" />
              </th>
              <th className="px-5 py-3.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            <AnimatePresence mode="popLayout">
              {paginatedStocks.length > 0 ? (
                paginatedStocks.map((stock) => {
                  const isPositive = stock.changePercent > 0;
                  const isSelected = selectedStockId === stock.id;
                  return (
                    <motion.tr
                      key={stock.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`hover:bg-slate-900/50 transition-colors group ${
                        isSelected ? 'bg-sky-500/10 hover:bg-sky-500/15 border-l-2 border-l-sky-500' : ''
                      }`}
                      id={`row-${stock.id}`}
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-sky-400 font-mono text-xs">
                        {stock.ticker}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col">
                          <span className="text-white text-sm line-clamp-1 group-hover:text-sky-300 transition-colors">
                            {stock.name}
                          </span>
                          <span className="text-xs text-slate-500 font-normal">
                            {stock.sector}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-sm text-slate-100">
                        ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-xs text-slate-300">
                        {stock.volume.toLocaleString('en-IN')}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-sm">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                            isPositive
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {isPositive ? '+' : ''}
                          {stock.changePercent.toFixed(2)}%
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-center">
                        <button
                          onClick={() => onSelectStock(stock)}
                          id={`btn-analyze-${stock.id}`}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold border transition-all ${
                            isSelected
                              ? 'bg-sky-500 text-slate-950 border-sky-400'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>AI Coach</span>
                        </button>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    No active assets matching current filters (search: "{searchTerm}")
                  </td>
                </tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Pagination controls bar */}
      <div className="flex items-center justify-between px-2 pt-1" id="table-pagination-controls">
        <span className="text-xs text-slate-500 font-medium">
          Showing {processedStocks.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{' '}
          {Math.min(currentPage * itemsPerPage, processedStocks.length)} of{' '}
          <span className="text-slate-300 font-semibold">{processedStocks.length}</span> companies
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => changePage(-1)}
            disabled={currentPage === 1}
            id="btn-page-prev"
            className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white disabled:pointer-events-none disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center justify-center font-mono text-xs text-slate-400 px-2 font-medium">
            Page {currentPage} of <span className="text-slate-200 ml-1">{totalPages}</span>
          </div>
          <button
            onClick={() => changePage(1)}
            disabled={currentPage === totalPages}
            id="btn-page-next"
            className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white disabled:pointer-events-none disabled:opacity-40 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
