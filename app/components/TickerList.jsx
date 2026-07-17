"use client";

import { useMemo, useState } from "react";
import { fixTicker } from "@/lib/format";

export default function TickerList({ tickers, onChange, onReset }) {
  const [draft, setDraft] = useState("");
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");

  const countLabel = useMemo(() => `${tickers.length} symbols`, [tickers.length]);

  function removeTicker(ticker) {
    onChange(tickers.filter((item) => item !== ticker));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const parts = draft.split(/[\s,]+/).filter(Boolean);
    if (!parts.length) return;

    const merged = [...tickers];
    for (const part of parts) {
      const next = fixTicker(part);
      if (next && !merged.includes(next)) merged.push(next);
    }
    onChange(merged);
    setDraft("");
  }

  function applyBulk() {
    const merged = [];
    for (const part of bulkText.split(/[\s,]+/)) {
      const next = fixTicker(part);
      if (next && !merged.includes(next)) merged.push(next);
    }
    onChange(merged);
    setBulkOpen(false);
  }

  return (
    <section className="panel ticker-panel">
      <div className="panel-head">
        <div>
          <h2>Watchlist</h2>
          <p className="muted">Add or remove symbols — saved on this device.</p>
        </div>
        <div className="panel-actions">
          <span className="count-pill">{countLabel}</span>
          <button type="button" className="ghost-btn" onClick={onReset}>
            Reset
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setBulkText(tickers.join(", "));
              setBulkOpen((open) => !open);
            }}
          >
            {bulkOpen ? "Done" : "Edit all"}
          </button>
        </div>
      </div>

      <form className="add-row" onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add symbol"
          aria-label="Add ticker"
        />
        <button type="submit" className="solid-btn">
          Add
        </button>
      </form>

      {bulkOpen ? (
        <div className="bulk-box">
          <textarea
            value={bulkText}
            onChange={(event) => setBulkText(event.target.value)}
            rows={4}
            placeholder="Comma-separated symbols"
          />
          <button type="button" className="solid-btn" onClick={applyBulk}>
            Save
          </button>
        </div>
      ) : null}

      <div className="chip-cloud">
        {tickers.map((ticker) => (
          <button
            key={ticker}
            type="button"
            className="chip"
            onClick={() => removeTicker(ticker)}
            title={`Remove ${ticker}`}
          >
            <span>{ticker}</span>
            <span className="chip-x" aria-hidden="true">
              ×
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
