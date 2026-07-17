export function fixTicker(ticker) {
  return ticker.trim().toUpperCase().replace(/\./g, "-");
}

export function parseTickers(input) {
  if (Array.isArray(input)) {
    return [...new Set(input.map(fixTicker).filter(Boolean))];
  }

  return [
    ...new Set(
      String(input)
        .split(/[\s,]+/)
        .map(fixTicker)
        .filter(Boolean)
    ),
  ];
}

export function formatPacificTime(date) {
  if (!date) return "No data available";

  const dt = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(dt.getTime())) return "No data available";

  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  })
    .format(dt)
    .replace(",", " @");
}
