"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { Badge, Card, LiveDot, cx } from "@/components/ui";
import { useZoomLive, zoomJoinPath } from "@/components/shared/ZoomJoin";
import {
  dateKeyInZone,
  formatTime,
  readerTimeZone,
  zoneLabel,
  zonedToInstant,
} from "@/lib/datetime";
import type { Locale } from "@/lib/i18n";

export type PanelSlot = {
  slug: string;
  time: string;
  durationMinutes: number;
  title: string;
  mode: "in-person" | "online" | "both";
};

export type PanelLabels = {
  todayTitle: string;
  liveNow: string;
  liveNowBody: string;
  joinZoom: string;
  nextUp: string;
  inProgress: string;
  concluded: string;
  online: string;
  inPerson: string;
  timezoneNote: string;
  viewFullSchedule: string;
  zoomUnavailable: string;
};

/**
 * "What is happening right now" — live seva, and the rest of today.
 *
 * This runs on the client for two reasons: the answer changes every minute,
 * and it has to be expressed in the *reader's* timezone. A statically
 * rendered version would be stale and in the wrong zone for half the sangha.
 */
export function TodayPanel({
  locale,
  slots,
  mandirTimezone,
  scheduleHref,
  labels,
  compact,
}: {
  locale: Locale;
  slots: PanelSlot[];
  mandirTimezone: string;
  scheduleHref: string;
  labels: PanelLabels;
  compact?: boolean;
}) {
  const zoomUrl = useZoomLive() ? zoomJoinPath(locale) : null;
  const [now, setNow] = useState<Date | null>(null);
  const [zone, setZone] = useState(mandirTimezone);

  useEffect(() => {
    setZone(readerTimeZone(mandirTimezone));
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, [mandirTimezone]);

  const resolved = useMemo(() => {
    const reference = now ?? new Date();
    const dateKey = dateKeyInZone(reference, mandirTimezone);
    return slots.map((slot) => {
      const start = zonedToInstant(dateKey, slot.time, mandirTimezone);
      const end = new Date(start.getTime() + slot.durationMinutes * 60_000);
      const status =
        reference >= end ? "done" : reference >= start ? "live" : ("upcoming" as const);
      return { ...slot, start, end, status };
    });
  }, [slots, mandirTimezone, now]);

  const live = resolved.find((slot) => slot.status === "live");
  const next = resolved.find((slot) => slot.status === "upcoming");
  const broadcasting = live && (live.mode === "online" || live.mode === "both");

  // Before hydration we cannot know the reader's clock; render the timetable
  // without any live/next emphasis rather than guessing and flickering.
  const settled = now !== null;

  if (compact) {
    const slot = settled ? live ?? next : undefined;
    const joinUrl = zoomUrl;
    const Glyph = joinUrl ? Icon.Video : Icon.Clock;
    const contents = (
      <>
        <Glyph className="quick-icon" />
        <span>
          <strong>{joinUrl ? labels.joinZoom : labels.todayTitle}</strong>
          <span>
            {slot ? `${formatTime(slot.start, locale, zone)} · ${slot.title}`
              : settled ? labels.concluded : labels.viewFullSchedule}
          </span>
        </span>
        <Icon.ChevronRight className="size-5" />
      </>
    );
    return joinUrl ? (
      <a href={joinUrl} data-zoom="join" target="_blank" rel="noopener noreferrer">{contents}</a>
    ) : (
      <Link href={scheduleHref}>{contents}</Link>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {settled && (broadcasting || zoomUrl) ? (
        <Card className="border-night-700 bg-night-800 p-6 text-sandal-100 shadow-lift">
          <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="mt-1.5">
                <LiveDot />
              </span>
              <div>
                <p className="text-sm font-bold tracking-[0.16em] text-marigold-300 uppercase">
                  {labels.liveNow}
                </p>
                <p className="mt-1 font-display text-2xl text-sandal-50">
                  {broadcasting && live ? live.title : labels.liveNow}
                </p>
                <p className="mt-1 text-sandal-200">
                  {zoomUrl
                    ? labels.liveNowBody
                    : locale === "mr"
                      ? "यजमानाने Zoom बैठक सुरू केल्यावर सहभागी होण्याचा दुवा दिसेल."
                      : "The Join on Zoom button will appear when the host starts the meeting."}
                  {broadcasting && live ? (
                    <>
                      {" "}· {formatTime(live.start, locale, zone)} –{" "}
                      {formatTime(live.end, locale, zone)}
                    </>
                  ) : null}
                </p>
              </div>
            </div>
            {zoomUrl ? (
              <a
                href={zoomUrl}
                data-zoom="join"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-marigold-400 px-6 py-3 font-semibold text-ink-900 hover:bg-marigold-300"
              >
                <Icon.Video className="h-5 w-5" />
                {labels.joinZoom}
              </a>
            ) : (
              <span className="shrink-0 rounded-full border border-sandal-400/40 px-5 py-2.5 text-sm text-sandal-200">
                {labels.zoomUnavailable}
              </span>
            )}
          </div>
        </Card>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-surface-raised px-6 py-4">
          <h2 className="flex items-center gap-2 text-lg">
            <Icon.Clock className="h-5 w-5 text-gold-500" />
            {labels.todayTitle}
          </h2>
          {/*
            No standing join button here by request. The route to Zoom is the
            per-seva "Online" badge on each row, plus the live-now card above
            while a broadcast is running.
          */}
          <Link
            href={scheduleHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline hover:underline-offset-4"
          >
            {labels.viewFullSchedule}
            <Icon.ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ul className="divide-y divide-hairline">
          {resolved.map((slot) => {
            const isLive = settled && slot.status === "live";
            const isNext = settled && next?.slug === slot.slug;
            const isDone = settled && slot.status === "done";
            return (
              <li
                key={slot.slug}
                className={cx(
                  "grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 px-3 py-2.5 text-sm sm:flex sm:items-center sm:px-6 sm:text-base",
                  isLive && "bg-accent-soft",
                  isDone && "opacity-55",
                )}
              >
                <span
                  className={cx(
                    "w-20 shrink-0 font-semibold tabular-nums sm:w-24",
                    isLive ? "text-accent" : "text-heading",
                  )}
                  suppressHydrationWarning
                >
                  {formatTime(slot.start, locale, zone)}
                </span>
                <span className="min-w-0 flex-1 font-medium text-body">{slot.title}</span>
                <span className="col-start-2 flex flex-wrap items-center gap-2">
                  {/*
                    This badge used to be an inert <span>. It is pill-shaped
                    and carries a video icon, so it reads as a button and
                    people tapped it expecting to join — and nothing happened.
                    For a seva that is actually broadcast, it is now the link
                    it already looked like.
                  */}
                  {slot.mode !== "in-person" ? (
                    zoomUrl && isLive ? (
                      <a
                        href={zoomUrl}
                        data-zoom="join"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${labels.joinZoom} — ${slot.title}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-marigold-200 bg-accent-soft px-3 py-1 text-sm font-semibold text-accent transition-colors hover:border-saffron-500 hover:bg-saffron-600 hover:text-sandal-50"
                      >
                        <Icon.Video className="h-3.5 w-3.5 shrink-0" />
                        {labels.online}
                      </a>
                    ) : (
                      <Badge tone="neutral">
                        <Icon.Video className="h-3.5 w-3.5" />
                        {labels.online}
                      </Badge>
                    )
                  ) : (
                    <Badge tone="neutral">{labels.inPerson}</Badge>
                  )}
                  {isLive ? <Badge tone="live">{labels.inProgress}</Badge> : null}
                  {isNext ? <Badge tone="accent">{labels.nextUp}</Badge> : null}
                </span>
              </li>
            );
          })}
        </ul>

        <p
          className="border-t border-hairline px-6 py-3 text-sm text-muted"
          suppressHydrationWarning
        >
          {labels.timezoneNote.replace("{zone}", zoneLabel(zone, locale))}
        </p>
      </Card>
    </div>
  );
}
