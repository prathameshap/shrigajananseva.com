import type { ReactNode } from "react";
import { cx } from "@/components/ui";

/**
 * Presentational pieces used across the admin console.
 *
 * Denser than the public site on purpose — staff scan tables, they do not
 * read prose. Typography stays at the site's accessible base size, but
 * padding and line-height tighten.
 */

export function AdminPage({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl text-heading sm:text-3xl">{title}</h1>
          {description ? <p className="mt-1.5 text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </header>
      {children}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        "overflow-hidden rounded-card border border-hairline bg-surface",
        className,
      )}
    >
      {title ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-surface-raised px-5 py-3">
          <h2 className="font-semibold text-heading">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function StatTile({
  label,
  value,
  note,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  note?: string;
  tone?: "neutral" | "warning" | "good";
}) {
  const tones = {
    neutral: "border-hairline",
    warning: "border-marigold-400",
    good: "border-tulsi-500",
  };
  return (
    <div className={cx("rounded-card border-l-4 bg-surface p-5 shadow-soft", tones[tone])}>
      <p className="text-sm font-semibold tracking-wide text-muted uppercase">{label}</p>
      <p className="mt-1 font-display text-3xl text-heading">{value}</p>
      {note ? <p className="mt-0.5 text-sm text-muted">{note}</p> : null}
    </div>
  );
}

/** Horizontally scrollable so wide tables never break the page on a phone. */
export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}

export function Table({ children }: { children: ReactNode }) {
  return <table className="w-full min-w-[44rem] text-left text-sm">{children}</table>;
}

export function Th({
  children,
  align = "left",
}: {
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      scope="col"
      className={cx(
        "border-b border-hairline px-5 py-3 font-semibold text-heading",
        align === "right" && "text-right",
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  className,
}: {
  children: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <td
      className={cx(
        "border-b border-hairline px-5 py-3 text-body",
        align === "right" && "text-right tabular-nums",
        className,
      )}
    >
      {children}
    </td>
  );
}

type PillTone = "neutral" | "good" | "warn" | "bad" | "info";

export function Pill({ tone = "neutral", children }: { tone?: PillTone; children: ReactNode }) {
  const tones: Record<PillTone, string> = {
    neutral: "bg-surface-raised text-muted border-hairline",
    good: "bg-tulsi-50 text-tulsi-700 border-tulsi-100",
    warn: "bg-marigold-100 text-marigold-800 border-marigold-200",
    bad: "bg-kumkum-100 text-kumkum-700 border-kumkum-200",
    info: "bg-saffron-50 text-saffron-700 border-saffron-200",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-10 text-center text-muted">
        {children}
      </td>
    </tr>
  );
}

/** Marks a control that exists but cannot act until a database is wired. */
export function NotWired({ children }: { children?: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-gold-400 bg-accent-soft/40 px-4 py-3 text-sm text-muted">
      {children ?? "This control is built but not connected — writes need the database."}
    </p>
  );
}

export function money(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function shortDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(iso));
}
