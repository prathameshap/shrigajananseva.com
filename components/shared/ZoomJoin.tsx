"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";
import { buttonClass, cx } from "@/components/ui";
import type { Locale } from "@/lib/i18n";

let live = false;
let timer: ReturnType<typeof setInterval> | undefined;
let controller: AbortController | null = null;
const listeners = new Set<() => void>();

async function refresh() {
  if (controller) return;
  const current = new AbortController();
  controller = current;
  try {
    const response = await fetch("/api/zoom/status", {
      cache: "no-store",
      signal: current.signal,
    });
    if (!response.ok) throw new Error("Zoom status unavailable");
    const data = (await response.json()) as { live?: boolean };
    if (!current.signal.aborted) live = data.live === true;
  } catch {
    if (!current.signal.aborted) live = false;
  } finally {
    if (controller === current) controller = null;
    if (!current.signal.aborted) listeners.forEach((listener) => listener());
  }
}

function onVisible() {
  if (document.visibilityState === "visible") void refresh();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    void refresh();
    timer = setInterval(() => void refresh(), 15_000);
    window.addEventListener("focus", onVisible);
    window.addEventListener("pageshow", onVisible);
    document.addEventListener("visibilitychange", onVisible);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      controller?.abort();
      controller = null;
      live = false;
      window.removeEventListener("focus", onVisible);
      window.removeEventListener("pageshow", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    }
  };
}

export function useZoomLive() {
  return useSyncExternalStore(subscribe, () => live, () => false);
}

export function zoomJoinPath(locale: Locale) {
  return `/api/zoom/join?locale=${locale}`;
}

export function ZoomJoin({
  locale,
  label,
  variant = "primary",
  className,
  showWaiting = true,
}: {
  locale: Locale;
  label: string;
  variant?: "primary" | "secondary";
  className?: string;
  showWaiting?: boolean;
}) {
  const isLive = useZoomLive();
  if (!isLive) {
    return showWaiting ? (
      <p className={cx("text-sm text-muted", className)}>
        {locale === "mr"
          ? "यजमानाने Zoom बैठक सुरू केल्यावर सहभागी होण्याचा दुवा दिसेल."
          : "The Join on Zoom button will appear when the host starts the meeting."}
      </p>
    ) : null;
  }
  return (
    <a
      href={zoomJoinPath(locale)}
      data-zoom="join"
      target="_blank"
      rel="noopener noreferrer"
      className={cx(buttonClass(variant), className)}
    >
      <Icon.Video className="h-5 w-5" />
      {label}
    </a>
  );
}
