import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScriptConfig } from '../types';
import { FileCode, Play, Copy, Check, Info, Mail, Clock, RefreshCw } from 'lucide-react';

interface SheetsAutomationPanelProps {
  exchange: 'NSE' | 'BSE';
}

export function SheetsAutomationPanel({ exchange }: SheetsAutomationPanelProps) {
  const [config, setConfig] = useState<ScriptConfig>({
    sheetName: exchange === 'NSE' ? 'NSE_Top250_Volume' : 'BSE_Top250_Volume',
    updateIntervalMinutes: 60,
    triggerHour: 9,
    enableNotifications: true,
    notificationEmail: 'user@example.com',
    sortBy: 'Volume',
    sortingOrder: 'DESC',
    tickerCount: 250,
  });

  const [generatedScript, setGeneratedScript] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Quick preset sheet name adjustments based on exchange toggle
  React.useEffect(() => {
    setConfig((prev) => ({
      ...prev,
      sheetName: exchange === 'NSE' ? 'NSE_Top250_Volume' : 'BSE_Top250_Volume',
    }));
  }, [exchange]);

  const handleInputChange = (field: keyof ScriptConfig, value: any) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenerateScript = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/gemini/script-generator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...config, exchange }),
      });
      const data = await response.json();
      if (data.success && data.script) {
        setGeneratedScript(data.script);
      } else {
        console.error('Failed to generate customized script');
      }
    } catch (e) {
      console.error('Error generating automate script:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedScript);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" id="looker-sheets-automations">
      {/* Configuration Builder Panel */}
      <div className="col-span-1 rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md lg:col-span-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="rounded-lg bg-emerald-500/10 p-1.5 text-emerald-400">
            <Clock className="h-4.5 w-4.5" />
          </span>
          <div>
            <h4 className="font-sans text-sm font-semibold text-white">Google Sheet Automator Configurator</h4>
            <p className="text-xs text-slate-500">Customize GOOGLEFINANCE pipeline options</p>
          </div>
        </div>

        <div className="space-y-4 text-xs font-medium text-slate-200">
          {/* Target Sheet Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-400">Target Google Sheet Tab ID</label>
            <input
              type="text"
              value={config.sheetName}
              onChange={(e) => handleInputChange('sheetName', e.target.value)}
              id="script-sheet-name"
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Ticker limit fetch */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400">Fetch Count</label>
              <select
                value={config.tickerCount}
                onChange={(e) => handleInputChange('tickerCount', parseInt(e.target.value))}
                id="script-ticker-count"
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-white outline-none cursor-pointer"
              >
                <option value={50}>Top 50 Movers</option>
                <option value={100}>Top 100 Companies</option>
                <option value={250}>Top 250 Traded</option>
              </select>
            </div>

            {/* Target sorting */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400">Default Sheet Sorting</label>
              <select
                value={config.sortingOrder}
                onChange={(e) => handleInputChange('sortingOrder', e.target.value)}
                id="script-sorting-order"
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-white outline-none cursor-pointer"
              >
                <option value="DESC">Volume Descending</option>
                <option value="ASC">Volume Ascending</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Auto refresh trigger hour */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400">Refresh Schedule Slot</label>
              <select
                value={config.triggerHour}
                onChange={(e) => handleInputChange('triggerHour', parseInt(e.target.value))}
                id="script-trigger-hour"
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-white outline-none cursor-pointer"
              >
                <option value={8}>08:00 AM Daily</option>
                <option value={9}>09:00 AM Daily</option>
                <option value={10}>10:00 AM Daily</option>
                <option value={15}>03:30 PM (Close)</option>
              </select>
            </div>

            {/* Update interval */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400">Batch Convert Formula</label>
              <select
                value={config.updateIntervalMinutes}
                onChange={(e) => handleInputChange('updateIntervalMinutes', parseInt(e.target.value))}
                id="script-update-interval"
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-white outline-none cursor-pointer"
              >
                <option value={30}>Every 30 Minutes</option>
                <option value={60}>Every 1 Hour</option>
                <option value={120}>Every 2 Hours</option>
              </select>
            </div>
          </div>

          {/* Email Notification trigger */}
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3 mt-1">
            <input
              type="checkbox"
              id="script-enable-notifications"
              checked={config.enableNotifications}
              onChange={(e) => handleInputChange('enableNotifications', e.target.checked)}
              className="h-4 w-4 rounded border-slate-800 bg-slate-900 text-emerald-500 accent-emerald-500 cursor-pointer"
            />
            <div className="flex flex-col">
              <label htmlFor="script-enable-notifications" className="font-semibold text-white text-[11px] cursor-pointer">
                Email Daily Digest Reports
              </label>
              <span className="text-[10px] text-slate-500">Mails Top 3 active volume outliers</span>
            </div>
          </div>

          {/* Target Email recipient */}
          <AnimatePresence>
            {config.enableNotifications && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-col gap-1.5 overflow-hidden"
              >
                <label className="text-slate-400">Report Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="email"
                    value={config.notificationEmail}
                    onChange={(e) => handleInputChange('notificationEmail', e.target.value)}
                    id="script-notification-email"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950/70 p-2 pl-9 text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions generate */}
          <button
            onClick={handleGenerateScript}
            disabled={isGenerating}
            id="btn-generate-script"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-all cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Assembling pipeline code...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Compile Apps Script (.gs)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Editor Visualizer & Guide */}
      <div className="col-span-1 flex flex-col rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-indigo-500/10 p-1.5 text-indigo-400">
              <FileCode className="h-4.5 w-4.5" />
            </span>
            <div>
              <h4 className="font-sans text-sm font-semibold text-white">Google Sheet Apps Script Editor</h4>
              <p className="text-xs text-slate-500">Ready-to-use background script pipeline source code</p>
            </div>
          </div>

          {generatedScript && (
            <button
              onClick={copyToClipboard}
              id="btn-copy-script"
              className="flex items-center gap-1.5 rounded-lg bg-slate-950 border border-slate-850 px-3 py-1 text-xs text-slate-300 hover:text-white hover:border-slate-700 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Script Code View box */}
        <div className="relative flex-1 min-h-[220px] rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs overflow-auto">
          {generatedScript ? (
            <pre className="text-slate-300 overflow-x-auto whitespace-pre select-all selection:bg-slate-800">
              <code>{generatedScript}</code>
            </pre>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <FileCode className="h-10 w-10 text-slate-700 animate-pulse mb-2" />
              <p className="font-sans font-semibold text-slate-400 text-sm">No automation script generated yet</p>
              <p className="font-sans text-slate-550 text-xs mt-1 max-w-sm">
                Click "Compile Apps Script" on the left panel to configure the GOOGLEFINANCE pipeline automation code tailored directly to your parameters!
              </p>
            </div>
          )}
        </div>

        {/* Step-by-Step linkage details */}
        <div className="mt-4 rounded-lg bg-indigo-500/5 border border-indigo-500/15 p-4 text-xs text-slate-300">
          <div className="flex items-start gap-2.5">
            <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <p className="font-bold text-white text-sm">How to activate your Looker Studio Pipeline:</p>
              <ol className="list-decimal pl-4 space-y-1.5 text-slate-400 font-medium">
                <li>Create or Open a spreadsheet at <a href="https://sheets.google.com" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">sheets.google.com</a>.</li>
                <li>Go to <b>Extensions &gt; Apps Script</b>.</li>
                <li>Clear any template code, paste your compiled script, and click the <b>floppy disk Save icon</b>.</li>
                <li>Test it immediately by selecting <code>refreshMarketData</code> at the top and clicking <b>Run</b> (authorize permissions if Google prompts you).</li>
                <li>Setup a daily schedule by clicking the <b>Triggers (alarm clock) icon</b> in the script sidebar, and configure it to run every morning.</li>
                <li>Connect data source to Looker Studio under <b>Create &gt; Google Sheets Connector</b>, picking this workbook and tab <b>"{config.sheetName}"</b>!</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
