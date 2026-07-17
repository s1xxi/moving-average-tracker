# LEVEL · SMA Break Scanner

A Vercel-ready Next.js site that ranks your watchlist by distance from the **8**, **10**, and **21-day** simple moving averages.

Your ticker list is saved in the browser (`localStorage`), so adds/removes stick across refreshes.

## Stack

- Next.js App Router
- Tailwind CSS
- `yahoo-finance2` (server-side Yahoo Finance data)

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Deploy with the default Next.js settings (no env vars required).

Or from the CLI:

```bash
npx vercel
```

## Notes

- Scans run through `/api/scan` so Yahoo requests stay server-side.
- Hobby plans may time out on very large lists; keep the watchlist under ~120 symbols.
- The default list matches your original Gradio watchlist and can be reset anytime.
