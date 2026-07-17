import { NextResponse } from "next/server";
import { parseTickers } from "@/lib/format";
import { scanMovingAverage } from "@/lib/sma";
import { SCAN_MODES } from "@/lib/defaults";

export const maxDuration = 60;
export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const modeId = body.mode;
    const tickers = parseTickers(body.tickers);
    const mode = SCAN_MODES.find((item) => item.id === modeId);

    if (!mode) {
      return NextResponse.json(
        { error: "Choose 8-day SMA, 10-day EMA, or 21-day SMA." },
        { status: 400 }
      );
    }

    if (!tickers.length) {
      return NextResponse.json(
        { error: "Add at least one ticker symbol." },
        { status: 400 }
      );
    }

    if (tickers.length > 120) {
      return NextResponse.json(
        { error: "Please keep the list to 120 tickers or fewer." },
        { status: 400 }
      );
    }

    const data = await scanMovingAverage(tickers, mode.period, mode.type);
    return NextResponse.json({
      ...data,
      modeId: mode.id,
      label: mode.label,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Scan failed." },
      { status: 500 }
    );
  }
}
