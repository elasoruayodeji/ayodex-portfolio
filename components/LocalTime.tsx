"use client";

import { useSyncExternalStore } from "react";

function formatLagosTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

function subscribe(callback: () => void) {
  const id = window.setInterval(callback, 30_000);
  return () => window.clearInterval(id);
}

/**
 * Renders current local time in Lagos (WAT, UTC+1) after hydration so static
 * exports never mismatch server render timestamps.
 */
export function LocalTime() {
  const time = useSyncExternalStore(
    subscribe,
    formatLagosTime,
    () => "",
  );

  if (!time) return null;

  return (
    <span className="tabular-nums text-ink-2">
      Lagos {time} WAT
    </span>
  );
}
