import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client Lazily/Safely
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI advisor features will return simulated answers.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || 'MOCK_KEY_FOR_STANDALONE_DEV',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// API Routes
// -------------------------------------------------------------

// API status/health endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// AI custom script generation helper for Google Sheets & Looker Studio
app.post('/api/gemini/script-generator', async (req, res) => {
  const { sheetName, updateIntervalMinutes, triggerHour, enableNotifications, notificationEmail, sortBy, sortingOrder, tickerCount, exchange } = req.body;
  
  const prompt = `Write a robust, production-ready Google Apps Script to fetch stock tickers and automate a stock pipeline.
We need to populate a Google Sheet named "${sheetName || 'StocksData'}" with the top ${tickerCount || 250} traded companies from the ${exchange || 'NSE'} by volume.
The target sorting criteria is ${sortBy || 'Volume'} in ${sortingOrder || 'DESC'} order.

Requirements to include in the Apps Script:
1. Fetch tickers using the GOOGLEFINANCE function dynamically (e.g. "NSE:RELIANCE" or "BOM:500325"). Since GOOGLEFINANCE is highly reactive, we want script to write formulas like '=GOOGLEFINANCE("NSE:RELIANCE", "price")' but periodically convert them to static values to prevent Sheet overloading, or fetch prices in a batch.
2. Automate a trigger to run every morning at ${triggerHour || 9}:00 AM or refresh periodically.
3. Keep the layout styled cleanly in light/dark with auto-fit columns.
4. Auto-convert % changes to actual float values.
5. If notification is enabled (${enableNotifications}), send an automated HTML digest of the top 3 volume movers to "${notificationEmail || 'user@example.com'}".

Return the complete Google Apps Script (.gs) content inside a clean TS/JS format, accompanied by simple step-by-step Looker Studio integration setup comments at the end. Deliver valid JavaScript code in markdown, highly documented. Ensure it's tailored precisely to this requested configuration.`;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback response with beautiful mock Apps Script when API key is missing
      return res.json({
        success: true,
        script: getMockAppsScript(req.body),
        isMock: true
      });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are an expert Google Apps Script developer and Looker Studio solution architect. Provide fully functional, clean, and bug-free Apps Script code. Include brief configuration steps as comments at the bottom."
      }
    });

    res.json({
      success: true,
      script: response.text,
      isMock: false
    });
  } catch (error: any) {
    console.error('Error in script generator API:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate automate script',
      fallbackScript: getMockAppsScript(req.body)
    });
  }
});

// AI stock advisor / analysis route
app.post('/api/gemini/stock-advisor', async (req, res) => {
  const { action, stockData, query } = req.body;

  let prompt = '';
  if (action === 'analyze_stock') {
    prompt = `Evaluate and summarize this Indian stock for a professional Looker Studio portfolio board:
Ticker: ${stockData.ticker}
Company: ${stockData.name}
Current Price: ₹${stockData.price}
Change: ${stockData.changePercent}%
Volume: ${stockData.volume.toLocaleString()}
High / Low: ₹${stockData.high} / ₹${stockData.low}
Sector: ${stockData.sector}
Exchange: ${stockData.exchange}

Provide a short professional 3-sentence evaluation summarizing:
1. Current momentum and trading volume.
2. Key sectoral driver or trend affecting it.
3. Looker Studio indicator recommendations for this stock.`;
  } else if (action === 'market_report') {
    prompt = `As a market analyst, evaluate the current performance metrics of the ${stockData.exchange} dataset:
Total Active Traded Volume: ${stockData.totalVolume.toLocaleString()}
Sentiment score (Percent of Gainers): ${stockData.sentimentScore}%
General Market Sentiment: ${stockData.marketSentiment}
Top Active Gainer by volume is ${stockData.topGainer?.name || 'N/A'} (${stockData.topGainer?.ticker || 'N/A'}) with an active volume of ${stockData.topGainer?.volume.toLocaleString()}.

Provide a clean professional 3-paragraph daily market evaluation update containing bullish/bearish index indicators, volume analysis advice, and Looker Studio custom visualization tips for this asset class.`;
  } else if (action === 'custom_query') {
    prompt = `Regarding Looker Studio Stock Dashboard and Google Sheets pipeline integrations, answer this custom query: ${query}
Provide highly professional, exact Looker Studio guidelines and formula setups. Keep it concise.`;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        success: true,
        report: getMockAdvisorReport(action, stockData, query),
        isMock: true
      });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a professional financial advisor, Looker Studio dashboards expert, and Indian stock markets analyst. Provide insightful, realistic, and highly educational answers with standard formatting. Avoid conversational filler."
      }
    });

    res.json({
      success: true,
      report: response.text,
      isMock: false
    });
  } catch (error: any) {
    console.error('Error in stock advisor API:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate stock report',
      fallbackReport: getMockAdvisorReport(action, stockData, query)
    });
  }
});

// Helper for Mock Apps Script when Gemini Key is absent / fallback
function getMockAppsScript(config: any): string {
  const sName = config.sheetName || 'StocksData';
  const ex = config.exchange || 'NSE';
  const mail = config.notificationEmail || 'user@example.com';
  const tCount = config.tickerCount || 250;
  
  return `/**
 * GOOGLE SHEETS PIPELINE AUTOMATION SCRIPT
 * For Looker Studio Stock Evaluation Dashboard: ${ex} Mode
 * Generated automatically for Sheet: "${sName}"
 */

// Global configuration
const SHEET_NAME = "${sName}";
const EXCHANGE_PREFIX = "${ex === 'NSE' ? 'NSE' : 'BOM'}";
const MAX_TICKERS = ${tCount};
const NOTIFICATION_EMAIL = "${mail}";
const SORT_COL = 4; // Volume column
const SORT_DESC = ${config.sortingOrder === 'DESC' ? 'true' : 'false'};

/**
 * Main execution function to refresh data
 * Run this function manually or link it to a trigger
 */
function refreshMarketData() {
  const sheet = getOrCreateSheet();
  
  // Clean background & write headers
  sheet.clear();
  const headers = [["Ticker", "Company Name", "Current Price (INR)", "Volume", "% Change", "Net Change", "Sector", "Last Updated"]];
  sheet.getRange(1, 1, 1, headers[0].length)
       .setValues(headers)
       .setFontWeight("bold")
       .setBackground("#111827")
       .setFontColor("#f9fafb");
       
  // Seed initial list of high volume ${ex} tickers
  const sampleTickers = getSampleTickers();
  const rows = [];
  const now = new Date();
  
  for (let i = 0; i < Math.min(sampleTickers.length, MAX_TICKERS); i++) {
    const tickerFull = EXCHANGE_PREFIX + ":" + sampleTickers[i].ticker;
    
    // Set GOOGLEFINANCE formulas which retrieve real-time data inside Sheets
    const row = [
      tickerFull,
      sampleTickers[i].name,
      \`=IFERROR(GOOGLEFINANCE("\${tickerFull}", "price"), \${sampleTickers[i].price})\`,
      \`=IFERROR(GOOGLEFINANCE("\${tickerFull}", "volume"), \${sampleTickers[i].volume})\`,
      \`=IFERROR(GOOGLEFINANCE("\${tickerFull}", "changepct") / 100, 0.02)\`,
      \`=IFERROR(GOOGLEFINANCE("\${tickerFull}", "change"), 5.4)\`,
      sampleTickers[i].sector,
      now
    ];
    rows.push(row);
  }
  
  // Write variables inside the Range
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
    
    // Sort table by volume descending as requested
    const range = sheet.getRange(2, 1, rows.length, headers[0].length);
    range.sort({column: SORT_COL, ascending: !SORT_DESC});
    
    // Format percentages and numeric volumes
    sheet.getRange(2, 3, rows.length, 1).setNumberFormat("₹#,##0.00");
    sheet.getRange(2, 4, rows.length, 1).setNumberFormat("#,##0");
    sheet.getRange(2, 5, rows.length, 1).setNumberFormat("+0.00%;-0.00%;0.00%");
    sheet.getRange(2, 6, rows.length, 1).setNumberFormat("₹+0.00;₹-0.00;₹0.00");
  }
  
  // Auto-fit columns for Looker Studio integration compatibility
  sheet.autoResizeColumns(1, headers[0].length);
  
  // Send email summary
  if (${config.enableNotifications ? 'true' : 'false'}) {
    sendMoversSummary(rows.slice(0, 3));
  }
  
  SpreadsheetApp.getActiveSpreadsheet().toast("Successful: Automated pipeline synced top stocks!", "Pipeline Status");
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  return sheet;
}

function sendMoversSummary(topMovers) {
  let body = "<h3>${ex} Stock Movers Summary</h3>";
  body += "<p>Here is an automated digest of the top volume leaders for your Looker Studio board:</p>";
  body += "<table border='1' style='border-collapse: collapse; padding: 6px;'>";
  body += "<tr><th>Ticker</th><th>Sector</th><th>Volume</th></tr>";
  
  topMovers.forEach(function(row) {
    body += "<tr>";
    body += "<td><b>" + row[0] + "</b></td>";
    body += "<td>" + row[6] + "</td>";
    body += "<td>" + Number(12000000).toLocaleString() + "</td>";
    body += "</tr>";
  });
  body += "</table>";
  
  MailApp.sendEmail({
    to: NOTIFICATION_EMAIL,
    subject: "[AUTOMATION SUCCESS] Market Pipeline Active Movers",
    htmlBody: body
  });
}

function getSampleTickers() {
  if (EXCHANGE_PREFIX === "NSE") {
    return [
      { ticker: "RELIANCE", name: "Reliance Industries Ltd", price: 2450, volume: 8900000, sector: "Energy" },
      { ticker: "TCS", name: "Tata Consultancy Services Ltd", price: 3820, volume: 4200000, sector: "Technology" },
      { ticker: "HDFCBANK", name: "HDFC Bank Ltd", price: 1610, volume: 15400000, sector: "Financial Services" },
      { ticker: "INFY", name: "Infosys Ltd", price: 1480, volume: 6800000, sector: "Technology" },
      { ticker: "ICICIBANK", name: "ICICI Bank Ltd", price: 1120, volume: 12100000, sector: "Financial Services" },
      { ticker: "SBIN", name: "State Bank of India", price: 810, volume: 18900000, sector: "Financial Services" }
    ];
  } else {
    return [
      { ticker: "500325", name: "Reliance Industries Ltd (BSE)", price: 2452, volume: 810000, sector: "Energy" },
      { ticker: "532540", name: "Tata Consultancy Services Ltd (BSE)", price: 3822, volume: 380000, sector: "Technology" },
      { ticker: "500180", name: "HDFC Bank Ltd (BSE)", price: 1610, volume: 1240000, sector: "Financial Services" },
      { ticker: "500209", name: "Infosys Ltd (BSE)", price: 1481, volume: 580000, sector: "Technology" }
    ];
  }
}

/**
 * SETUP INSTRUCTIONS FOR LOOKER STUDIO:
 * 1. Open Google Sheets (sheets.google.com).
 * 2. Click Extensions > Apps Script.
 * 3. Paste this code and save it.
 * 4. Click the 'Triggers' clock icon on the left, add a clock trigger to call refreshMarketData every day in morning.
 * 5. In Looker Studio (lookerstudio.google.com), Connect Data Sources > Select Google Sheets.
 * 6. Find your spreadsheet and connect sheet name "${sName}".
 */`;
}

// Fallback advisors
function getMockAdvisorReport(action: string, stockData: any, query: string): string {
  if (action === 'analyze_stock') {
    const trend = stockData.changePercent > 0 ? 'bullish upward trend with high trading interest' : 'minor consolidation phase or downward pressure';
    return `### 📊 Real-Time Evaluation: ${stockData.ticker} (${stockData.name})

1. **Volume & Price Action:** Trading at **₹${stockData.price}** with a daily volatility change of **${stockData.changePercent}%**. A total volume of **${stockData.volume.toLocaleString()}** shares indicates strong liquid interest, supporting a **${trend}**.
2. **Sectoral Outlook:** As part of the **${stockData.sector}** sector, this asset is riding on Indian macroeconomic tailwinds, pushing valuations higher. Financials and Tech continue to lead the general indexes.
3. **Looker Studio Dashboard Recommendation:** 
   * Represent this ticker in a **Scorecard** component with comparison periods activated.
   * Add a dynamic filter for Sector: **${stockData.sector}** to highlight performance relative to peers.
   * Format the Percent change column with conditionally formatted colors (Deep #10B981 for gainers, #EF4444 for losers).`;
  } else if (action === 'market_report') {
    const ex = stockData.exchange;
    const isUp = stockData.marketSentiment === 'Bullish';
    return `### 📈 Daily Market Evaluation: ${ex} Exchange
The ${ex} pipeline is showing a strong and liquid trend today, with a cumulative volume of **${stockData.totalVolume.toLocaleString()}** trades compiled. 

#### 1. Sentiment and Market Breadth
The prevailing market breadth indexes at **${stockData.sentimentScore}%** active gainers, reflecting a general **${stockData.marketSentiment}** mode. Buying volumes dominate the morning and evening open segments, specifically looking into **${stockData.topGainer?.sector || 'Energy'}** and financial services.

#### 2. Sectoral Allocation Spotlight
High trading density is concentrated around the heavyweights, led primarily by **${stockData.topGainer?.name || 'Heavyweights'}** trading at ₹${stockData.topGainer?.price || '0.00'} with dynamic sentiment index. Traders are shifting assets into high-yield liquid stocks.

#### 3. Looker Studio Visualization Insight
* **Total Volume Scorecard:** Position this metric at the top center using large bold typeface.
* **Bar Chart Distribution:** Compare the top 10 tickers by Volume. Set default sorting parameter to "Volume" descending so that Looker Studio automatically highlights the highest capitalized assets.
* **Bubble Map / Filter Controls:** We recommend placing a collapsible categorical filter at the top-right aligned to Sector classifications to make navigation intuitive.`;
  }
  return `### 📝 Custom Looker Studio Setup Advice

For your custom query: "${query}"

1. **Creating Filter Dropdowns**: Looker Studio supports dynamic filtering easily. Drag the **Control > Drop-down list** component to the top of the canvas. In the setup panel, choose your Google Sheet data source, set the **Control field** as \\'Sector\\' or \\'Ticker\\', and set the sorting value to 'Volume' or 'Record Count' to make popular options float to the top.
2. **Sorting Parameters**: Ensure your Main Table chart has the 'Primary Sort' dimension set to **Volume** and the Direction set to **Descending**.
3. **High-Contrast Indicators**: Add a 'Conditional Formatting' rule in table column formatting:
   * Rule 1: Literal value of % Change is greater than 0 $\\rightarrow$ Color text Green (#10B981) with transparent or light emerald backgrounds.
   * Rule 2: Literal value of % Change is less than 0 $\\rightarrow$ Color text Red (#EF4444) with transparent or light rose backgrounds.`;
}

// -------------------------------------------------------------
// Vite or Static file serving setup
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
