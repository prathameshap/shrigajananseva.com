import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  shortDate,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { can } from "@/lib/admin/types";
import { getOccasion } from "@/lib/content";
import { localePath, t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Occasion",
  robots: { index: false, follow: false },
};

export default async function AdminOccasionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const locale = await resolveLocale(params as unknown as Promise<{ locale: string }>);
  const session = await requireAdmin(locale, "occasions.view");

  const occasion = getOccasion(slug);
  if (!occasion) notFound();

  const rsvps = await adminRepo.listRsvps(slug);
  const confirmed = rsvps.filter((r) => r.status === "confirmed");
  const waitlisted = rsvps.filter((r) => r.status === "waitlisted");
  const cancelled = rsvps.filter((r) => r.status === "cancelled");

  const expected = confirmed.reduce((sum, r) => sum + r.partySize, 0);
  const checkedIn = confirmed
    .filter((r) => r.checkedInAt)
    .reduce((sum, r) => sum + r.partySize, 0);
  const remaining = occasion.capacity ? occasion.capacity - expected : null;

  return (
    <AdminPage
      title={t(occasion.title, locale)}
      description={`${shortDate(occasion.start)}${occasion.dateConfirmed ? "" : " — date not confirmed"}`}
      actions={
        <>
          <Link
            href={localePath(locale, `/occasions/${occasion.slug}`)}
            className="rounded-full border border-hairline bg-surface px-4 py-2 text-sm font-semibold text-heading"
          >
            View public page
          </Link>
          <Link
            href={localePath(locale, "/admin/occasions")}
            className="rounded-full border border-hairline bg-surface px-4 py-2 text-sm font-semibold text-heading"
          >
            ← All occasions
          </Link>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Expected" value={expected} note="people confirmed" />
        <StatTile
          label="Checked in"
          value={checkedIn}
          note={`${expected - checkedIn} still to arrive`}
        />
        <StatTile
          label="Waitlisted"
          value={waitlisted.length}
          tone={waitlisted.length ? "warning" : "neutral"}
        />
        <StatTile
          label="Places left"
          value={remaining === null ? "uncapped" : Math.max(0, remaining)}
          tone={remaining !== null && remaining <= 0 ? "warning" : "good"}
        />
      </div>

      <Panel title={`Registrations (${rsvps.length})`}>
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Household</Th>
                <Th align="right">Party</Th>
                <Th>Status</Th>
                <Th>Notes</Th>
                <Th>Ticket</Th>
                <Th>Check-in</Th>
              </tr>
            </thead>
            <tbody>
              {rsvps.length === 0 ? (
                <EmptyRow colSpan={6}>Nobody has registered yet.</EmptyRow>
              ) : (
                [...confirmed, ...waitlisted, ...cancelled].map((rsvp) => (
                  <tr key={rsvp.id} className={rsvp.status === "cancelled" ? "opacity-55" : undefined}>
                    <Td>
                      <Link
                        href={localePath(locale, `/admin/devotees/${rsvp.householdId}`)}
                        className="font-medium text-brand hover:underline"
                      >
                        {rsvp.householdName}
                      </Link>
                    </Td>
                    <Td align="right">{rsvp.partySize}</Td>
                    <Td>
                      <Pill
                        tone={
                          rsvp.status === "confirmed"
                            ? "good"
                            : rsvp.status === "waitlisted"
                              ? "warn"
                              : "neutral"
                        }
                      >
                        {rsvp.status}
                      </Pill>
                    </Td>
                    <Td className="max-w-xs text-xs">{rsvp.dietaryNotes ?? "—"}</Td>
                    <Td>
                      <span className="font-mono text-xs">{rsvp.ticketCode}</span>
                    </Td>
                    <Td>
                      {rsvp.checkedInAt ? (
                        <Pill tone="good">in</Pill>
                      ) : rsvp.status === "confirmed" ? (
                        <Pill>awaiting</Pill>
                      ) : (
                        "—"
                      )}
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      {can(session.role, "rsvps.manage") ? (
        <NotWired>
          Promoting from the waitlist, cancelling a registration and adjusting capacity are
          designed but not connected. Post-event attendance export arrives with the same work.
        </NotWired>
      ) : null}
    </AdminPage>
  );
}
