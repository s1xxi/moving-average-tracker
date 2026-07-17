import YahooFinance from "yahoo-finance2";
import { fixTicker, formatPacificTime } from "./format";

const yahooFinance = new YahooFinance({
  suppressNotices: ["yahooSurvey"],
});

function daysAgo(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}

function mean(values) {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function emaLast(values, period) {
  if (values.length < period) return null;

  const multiplier = 2 / (period + 1);
  let ema = mean(values.slice(0, period));

  for (let i = period; i < values.length; i += 1) {
    ema = values[i] * multiplier + ema * (1 - multiplier);
  }

  return ema;
}

async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await mapper(items[current], current);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () =>
    worker()
  );
  await Promise.all(workers);
  return results;
}

async function fetchTickerSnapshot(ticker, period, type) {
  const symbol = fixTicker(ticker);
  const chart = await yahooFinance.chart(symbol, {
    period1: daysAgo(Math.max(90, period + 30)),
    interval: "1d",
  });

  const closes = (chart.quotes || [])
    .filter((quote) => quote?.close != null)
    .map((quote) => ({
      close: Number(quote.close),
      date: quote.date,
    }));

  if (closes.length < period) {
    return null;
  }

  const closeValues = closes.map((row) => row.close);
  const average =
    type === "EMA"
      ? emaLast(closeValues, period)
      : mean(closeValues.slice(-period));

  const currentPrice =
    chart.meta?.regularMarketPrice ?? closes[closes.length - 1].close;

  if (average == null || currentPrice == null) {
    return null;
  }

  const pctFromAvg = ((currentPrice - average) / average) * 100;
  const lastTime =
    chart.meta?.regularMarketTime ?? closes[closes.length - 1].date;

  return {
    ticker: symbol,
    price: currentPrice,
    average,
    pctFromAvg,
    lastUpdated: formatPacificTime(lastTime),
  };
}

export async function scanMovingAverage(tickers, period, type) {
  const snapshots = await mapWithConcurrency(tickers, 8, async (ticker) => {
    try {
      return await fetchTickerSnapshot(ticker, period, type);
    } catch {
      return null;
    }
  });

  const results = snapshots
    .filter(Boolean)
    .sort((a, b) => b.pctFromAvg - a.pctFromAvg);

  const lastUpdated =
    results.find((row) => row.lastUpdated)?.lastUpdated || "No data available";

  return { period, type, lastUpdated, results };
}
