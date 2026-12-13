"use client";
// Beside the offer: how many checks were completed here in the last 7 days,
// read from the site's own event record (GET /api/_site/proof). The line
// renders only when the count is above zero — a zero or an unknown count is
// never shown as social proof, and no review or user number is invented here.
import { useEffect, useState, type ReactNode } from "react";

export function WeeklyResults(): ReactNode {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    fetch("/api/_site/proof", { headers: { accept: "application/json" }, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        const n = body && typeof body.results7d === "number" ? Math.floor(body.results7d) : 0;
        if (alive && Number.isFinite(n) && n > 0) setCount(n);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (!count) return null;
  return (
    <p
      className="ycc-weekly-results"
      data-ycc-weekly-results="true"
      style={{ margin: "0 0 12px", fontSize: "0.875rem", color: "var(--text-muted, inherit)", textAlign: "center" }}
    >
      {count.toLocaleString("en-US")} {count === 1 ? "check" : "checks"} completed here in the last 7 days.
    </p>
  );
}
