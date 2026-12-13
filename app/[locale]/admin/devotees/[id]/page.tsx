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
  money,
  shortDate,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { can, isReadOnly } from "@/lib/admin/types";
import { getOccasion } from "@/lib/content";
import { localePath, t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Household",
  robots: { index: false, follow: false },
};

export default async function HouseholdDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { id } = await params;
  const locale = await resolveLocale(params as unknown as Promise<{ locale: string }>);
  const session = await requireAdmin(locale, "devotees.view");

  const household = await adminRepo.getHousehold(id);
  if (!household) notFound();

  const [allRsvps, allDonations] = await Promise.all([
    adminRepo.listRsvps(),
    adminRepo.listDonations(),
  ]);

  const rsvps = allRsvps.filter((r) => r.householdId === id);
  const donations = allDonations.filter((d) => d.householdId === id);

  return (
    <AdminPage
      title={household.name}
      description={household.primaryEmail}
      actions={
        <Link
          href={localePath(locale, "/admin/devotees")}
          className="rounded-full border border-hairline bg-surface px-4 py-2 text-sm font-semibold text-heading"
        >
          ← All households
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Members" value={household.memberCount} />
        <StatTile label="Joined" value={shortDate(household.joinedOn)} />
        <StatTile
          label="Last attended"
          value={household.lastSeenOn ? shortDate(household.lastSeenOn) : "Never"}
          tone={household.lastSeenOn ? "neutral" : "warning"}
        />
        {can(session.role, "donations.view") ? (
          <StatTile label="Lifetime giving" value={money(household.lifetimeGiving)} />
        ) : null}
      </div>

      <Panel title="Contact">
        <dl className="divide-y divide-hairline">
          {[
            ["Email", household.primaryEmail],
            ["Phone", household.phone ?? "— not given —"],
            ["City", household.city],
            ["Tags", household.tags.join(", ") || "—"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap gap-x-6 gap-y-1 px-5 py-3">
              <dt className="w-32 shrink-0 text-sm font-semibold text-heading">{label}</dt>
              <dd className="text-sm text-body">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Registrations">
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Occasion</Th>
                <Th align="right">Party</Th>
                <Th>Status</Th>
                <Th>Ticket</Th>
              </tr>
            </thead>
            <tbody>
              {rsvps.length === 0 ? (
                <EmptyRow colSpan={4}>No registrations recorded.</EmptyRow>
              ) : (
                rsvps.map((rsvp) => {
                  const occasion = getOccasion(rsvp.occasionSlug);
                  return (
                    <tr key={rsvp.id}>
                      <Td>{occasion ? t(occasion.title, locale) : rsvp.occasionSlug}</Td>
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
                      <Td>
                        <span className="font-mono text-xs">{rsvp.ticketCode}</span>
                      </Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      {can(session.role, "donations.view") ? (
        <Panel title="Giving history">
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Date</Th>
                  <Th>Fund</Th>
                  <Th>Method</Th>
                  <Th align="right">Amount</Th>
                  <Th>Receipt</Th>
                </tr>
              </thead>
              <tbody>
                {donations.length === 0 ? (
                  <EmptyRow colSpan={5}>No gifts recorded.</EmptyRow>
                ) : (
                  donations.map((donation) => (
                    <tr key={donation.id}>
                      <Td>{shortDate(donation.date)}</Td>
                      <Td>{donation.fundSlug}</Td>
                      <Td>{donation.method}</Td>
                      <Td align="right">{money(donation.amount)}</Td>
                      <Td>
                        {donation.receiptIssued ? (
                          <span className="font-mono text-xs">{donation.receiptNumber}</span>
                        ) : (
                          <Pill tone="warn">due</Pill>
                        )}
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </TableWrap>
        </Panel>
      ) : null}

      {!isReadOnly(session.role) && can(session.role, "devotees.edit") ? (
        <NotWired>
          Editing contact details, members and tags is designed but not connected.
        </NotWired>
      ) : null}
    </AdminPage>
  );
}
