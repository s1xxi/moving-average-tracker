"use client";

export default function ScanResults({ mode, loading, error, data }) {
  if (loading) {
    return (
      <section className="panel results-panel">
        <div className="loading-block">
          <div className="pulse-bar" />
          <p>Checking {mode.label}…</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel results-panel">
        <p className="error-text">{error}</p>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="panel results-panel empty-results">
        <h2>Results</h2>
        <p className="muted">
          Pick an SMA or EMA above, then check levels against your list.
        </p>
      </section>
    );
  }

  const above = data.results.filter((row) => row.pctFromAvg >= 0);
  const below = data.results.filter((row) => row.pctFromAvg < 0);

  return (
    <section className="panel results-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">{data.lastUpdated}</p>
          <h2>{mode.label}</h2>
        </div>
        <div className="stat-row">
          <div className="stat above">
            <span>{above.length}</span>
            <small>Above</small>
          </div>
          <div className="stat below">
            <span>{below.length}</span>
            <small>Below</small>
          </div>
        </div>
      </div>

      {!data.results.length ? (
        <p className="muted">Nothing to show.</p>
      ) : (
        <ol className="result-list">
          {data.results.map((row, index) => {
            const isAbove = row.pctFromAvg >= 0;
            const showDivider =
              index > 0 &&
              data.results[index - 1].pctFromAvg >= 0 &&
              row.pctFromAvg < 0;

            return (
              <li key={row.ticker}>
                {showDivider ? <div className="divider-line" /> : null}
                <div className={`result-row ${isAbove ? "is-above" : "is-below"}`}>
                  <div className="rank">{index + 1}</div>
                  <div className="ticker-meta">
                    <strong>{row.ticker}</strong>
                    <span>
                      ${row.price.toFixed(2)} · {mode.type}{" "}
                      {row.average.toFixed(2)}
                    </span>
                  </div>
                  <div className={`pct ${isAbove ? "up" : "down"}`}>
                    {isAbove ? "+" : ""}
                    {row.pctFromAvg.toFixed(2)}%
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
