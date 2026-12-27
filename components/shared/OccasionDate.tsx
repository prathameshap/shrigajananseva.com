import { LocalTime } from "@/components/shared/LocalTime";
import type { Occasion } from "@/lib/content";
import { dateKeyInZone, formatDate } from "@/lib/datetime";
import type { Locale } from "@/lib/i18n";

export function OccasionDate({
  occasion,
  locale,
  serverZone,
  mode = "datetime",
}: {
  occasion: Pick<Occasion, "start" | "end" | "allDay">;
  locale: Locale;
  serverZone: string;
  mode?: "date" | "datetime";
}) {
  if (occasion.allDay) {
    const start = new Date(occasion.start);
    const end = new Date(occasion.end);
    const startKey = dateKeyInZone(start, serverZone);
    const endKey = dateKeyInZone(end, serverZone);
    const first = formatDate(start, locale, serverZone, "medium");
    return (
      <time dateTime={startKey}>
        {startKey === endKey ? first : `${first} – ${formatDate(end, locale, serverZone, "medium")}`}
      </time>
    );
  }

  return <LocalTime iso={occasion.start} locale={locale} serverZone={serverZone} mode={mode} />;
}
