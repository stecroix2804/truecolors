"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Counts a page view (anonymous, no cookie) for the admin statistics. */
export default function Tracker() {
  const path = usePathname();
  useEffect(() => {
    if (!path) return;
    const body = JSON.stringify({ path, referrer: document.referrer });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
    else fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
  }, [path]);
  return null;
}
