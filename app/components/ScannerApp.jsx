"use client";

import { useEffect, useState } from "react";
import { DEFAULT_TICKERS, SCAN_MODES, STORAGE_KEY } from "@/lib/defaults";
import TickerList from "./TickerList";
import ScanResults from "./ScanResults";

export default function ScannerApp() {
  const [tickers, setTickers] = useState(DEFAULT_TICKERS);
  const [hydrated, setHydrated] = useState(false);
  const [modeId, setModeId] = useState(SCAN_MODES[0].id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  const mode = SCAN_MODES.find((item) => item.id === modeId) || SCAN_MODES[0];

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          setTickers(parsed);
        }
      }
    } catch {
      // keep defaults
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickers));
  }, [tickers, hydrated]);

  async function runScan(nextModeId = modeId) {
    setLoading(true);
    setError("");
    setModeId(nextModeId);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickers, mode: nextModeId }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Scan failed.");
      }

      setData(payload);
    } catch (err) {
      setData(null);
      setError(err.message || "Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <h1 className="brand">Moving Average Tracker</h1>
        <p className="lede">
          Rank your watchlist by how far price sits above or below a moving
          average. SMA weighs every day equally. EMA puts more weight on recent
          prices.
        </p>

        <div className="mode-grid" role="tablist" aria-label="Average type">
          {SCAN_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={modeId === item.id}
              className={modeId === item.id ? "mode-btn active" : "mode-btn"}
              onClick={() => setModeId(item.id)}
            >
              <span className="mode-type">{item.type}</span>
              <strong>{item.label}</strong>
              <small>{item.blurb}</small>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="run-btn"
          onClick={() => runScan(modeId)}
          disabled={loading || !tickers.length}
        >
          {loading ? "Reading…" : `Check ${mode.label}`}
        </button>
      </header>

      <main className="layout-stack">
        <TickerList
          tickers={tickers}
          onChange={setTickers}
          onReset={() => setTickers(DEFAULT_TICKERS)}
        />
        <ScanResults
          mode={
            data
              ? SCAN_MODES.find((item) => item.id === data.modeId) || mode
              : mode
          }
          loading={loading}
          error={error}
          data={data}
        />
      </main>
    </div>
  );
}
