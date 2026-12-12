"use client";
// price_view: the pricing contract's own funnel event, fired where prices are
// actually displayed (the pricing page's rate card). The measurement kit's
// track() dedupes and honours the measurement mode; this reports nothing on a
// page that shows no prices.
import { useEffect } from "react";
import { track } from "../../lib/shipsite-events";

export function PriceViewReporter() {
  useEffect(() => {
    track("price_view", { surface: "pricing_page" });
  }, []);
  return null;
}
