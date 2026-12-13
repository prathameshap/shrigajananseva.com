import type { Metadata } from "next";
import Link from "next/link";
import {
  AdminPage,
  NotWired,
  Panel,
  Pill,
  StatTile,
  Table,
  TableWrap,
  Td,
  Th,
  EmptyRow,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { upcomingOccasions } from "@/lib/content";
import { localePath, t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Live check-in",
  robots: { index: false, follow: false },
};

/**
 * Gate-desk view for the day of an occasion.
 *
 * Deliberately the simplest screen in the console: it is used standing up,
 * on a phone, by a volunteer who was handed the device two minutes ago.
 */
export default async function CheckInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await resolveLocale(params);
  await requireAdmin(locale, "checkin.operate");

  const query = await searchParams;
  const upcoming = upcomingOccasions(new Date(), 5);
  const selected =
    (typeof query.occasion === "string" ? query.occasion : null) ?? upcoming[0]?.slug ?? null;

  const rsvps = selected ? await adminRepo.listRsvps(selected) : [];
  const confirmed = rsvps.filter((r) => r.status === "confirmed");
  const expected = confirmed.reduce((sum, r) => sum + r.partySize, 0);
  const inSoFar = confirmed
    .filter((r) => r.checkedInAt)
    .reduce((sum, r) => sum + r.partySize, 0);

  return (
    <AdminPage
      title="Live check-in"
      description="Scan a ticket QR, or find a household by name."
    >
      <Panel>
        <div className="flex flex-wrap items-center gap-2 p-4">
          <span className="text-sm font-semibold text-heading">Occasion</span>
          {upcoming.map((occasion) => (
            <Link
              key={occasion.slug}
              href={localePath(locale, `/admin/check-in?occasion=${occasion.slug}`)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                selected === occasion.slug
                  ? "bg-saffron-600 text-sandal-50"
                  : "text-muted hover:text-heading"
              }`}
            >
              {t(occasion.title, locale)}
            </Link>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Expected" value={expected} />
        <StatTile label="Checked in" value={inSoFar} tone="good" />
        <StatTile
          label="Still to arrive"
          value={Math.max(0, expected - inSoFar)}
          tone={expected - inSoFar > 0 ? "warning" : "good"}
        />
      </div>

      <Panel title="Arrivals">
        <div className="border-b border-hairline bg-surface-raised p-4">
          <input
            placeholder="Scan QR or type a household name…"
            aria-label="Find a registration"
            disabled
            className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-body disabled:opacity-60"
          />
        </div>
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Household</Th>
                <Th align="right">Party</Th>
                <Th>Ticket</Th>
                <Th align="right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {confirmed.length === 0 ? (
                <EmptyRow colSpan={4}>No confirmed registrations for this occasion.</EmptyRow>
              ) : (
                confirmed.map((rsvp) => (
                  <tr key={rsvp.id}>
                    <Td>{rsvp.householdName}</Td>
                    <Td align="right">{rsvp.partySize}</Td>
                    <Td>
                      <span className="font-mono text-xs">{rsvp.ticketCode}</span>
                    </Td>
                    <Td align="right">
                      {rsvp.checkedInAt ? (
                        <Pill tone="good">checked in</Pill>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="cursor-not-allowed rounded-full bg-saffron-600 px-4 py-1.5 text-xs font-semibold text-sandal-50 opacity-55"
                        >
                          Check in
                        </button>
                      )}
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      <NotWired>
        QR scanning, walk-in registration and no-show marking are designed but not connected.
        Scanning also needs the scoped scanner-role grant for gate volunteers, so a helper
        can check people in without seeing giving history.
      </NotWired>
    </AdminPage>
  );
}
