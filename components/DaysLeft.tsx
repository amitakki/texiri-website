"use client";

import { useEffect, useState } from "react";

/**
 * Counts the days to a date, worked out in the visitor's browser because the page itself is built ahead of time. Shows the
 * date until then, without JavaScript, and once the date has passed.
 */
export function DaysLeft({ date, fallback }: { date: string; fallback: string }) {
  const [days, setDays] = useState(0);
  useEffect(() => {
    const now = new Date();
    setDays(Math.round((Date.parse(`${date}T00:00:00Z`) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000));
  }, [date]);
  return <>{days > 0 ? `${days} ${days === 1 ? "day" : "days"} left` : fallback}</>;
}
