import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import {
  AdminPage,
  Panel,
  Pill,
  StatTile,
  Table,
  TableWrap,
  Td,
  Th,
  money,
  shortDate,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { can } from "@/lib/admin/types";
import { upcomingOccasions, getOccasion } from "@/lib/content";
import { localePath, t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboard({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "dashboard.view");
  const query = await searchParams;
  const denied = typeof query.denied === "string" ? query.denied : null;

  const [households, rsvps, donations, privacy, shifts] = await Promise.all([
    adminRepo.listHouseholds(),
    adminRepo.listRsvps(),
    adminRepo.listDonations(),
    adminRepo.listPrivacyRequests(),
    adminRepo.listShifts(),
  ]);

  const thisYear = new Date().getFullYear();
  const givingThisYear = donations
    .filter((d) => new Date(d.date).getFullYear() === thisYear)
    .reduce((sum, d) => sum + d.amount, 0);

  const unreceipted = donations.filter((d) => !d.receiptIssued);
  const openRequests = privacy.filter((r) => r.status !== "closed");
  const shortShifts = shifts.filter((s) => s.filled < s.needed);
  const next = upcomingOccasions(new Date(), 3);

  return (
    <AdminPage
      title="Dashboard"
      description="Everything needing attention, in one place."
    >
      {denied ? (
        <p className="rounded-card border border-marigold-400 bg-marigold-100 px-4 py-3 text-sm text-marigold-800">
          That screen is not available to your role. Permission required:{" "}
          <code className="font-mono">{denied}</code>.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Households" value={households.length} note="on the roll" />
        {can(session.role, "donations.view") ? (
          <StatTile
            label={`Giving ${thisYear}`}
            value={money(givingThisYear)}
            note={`${donations.length} gifts recorded`}
          />
        ) : null}
        {can(session.role, "donations.record") ? (
          <StatTile
            label="Receipts due"
            value={unreceipted.length}
            note="gifts without a receipt"
            tone={unreceipted.length ? "warning" : "good"}
          />
        ) : null}
        {can(session.role, "privacy.handle") ? (
          <StatTile
            label="Privacy requests"
            value={openRequests.length}
            note="open, SLA running"
            tone={openRequests.length ? "warning" : "good"}
          />
        ) : null}
        {can(session.role, "volunteers.manage") ? (
          <StatTile
            label="Short shifts"
            value={shortShifts.length}
            note="roles still unfilled"
            tone={shortShifts.length ? "warning" : "good"}
          />
        ) : null}
      </div>

      {/* Upcoming occasions */}
      {can(session.role, "occasions.view") ? (
        <Panel
          title="Next occasions"
          action={
            <Link
              href={localePath(locale, "/admin/occasions")}
              className="text-sm font-semibold text-accent hover:underline"
            >
              All occasions
            </Link>
          }
        >
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Occasion</Th>
                  <Th>Date</Th>
                  <Th align="right">Registered</Th>
                  <Th align="right">Capacity</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {next.map((occasion) => {
                  const booked = rsvps
                    .filter((r) => r.occasionSlug === occasion.slug && r.status === "confirmed")
                    .reduce((sum, r) => sum + r.partySize, 0);
                  const pct = occasion.capacity ? booked / occasion.capacity : 0;
                  return (
                    <tr key={occasion.slug}>
                      <Td>
                        <Link
                          href={localePath(locale, `/admin/occasions/${occasion.slug}`)}
                          className="font-medium text-brand hover:underline"
                        >
                          {t(occasion.title, locale)}
                        </Link>
                      </Td>
                      <Td>
                        {shortDate(occasion.start)}
                        {!occasion.dateConfirmed ? (
                          <span className="ml-2">
                            <Pill tone="warn">unconfirmed</Pill>
                          </span>
                        ) : null}
                      </Td>
                      <Td align="right">{booked}</Td>
                      <Td align="right">{occasion.capacity ?? "—"}</Td>
                      <Td>
                        {!occasion.rsvpOpen ? (
                          <Pill>registration closed</Pill>
                        ) : pct >= 1 ? (
                          <Pill tone="bad">full</Pill>
                        ) : pct >= 0.9 ? (
                          <Pill tone="warn">waitlist</Pill>
                        ) : (
                          <Pill tone="good">open</Pill>
                        )}
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </TableWrap>
        </Panel>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Receipts due */}
        {can(session.role, "receipts.issue") && unreceipted.length ? (
          <Panel
            title="Gifts awaiting a receipt"
            action={
              <Link
                href={localePath(locale, "/admin/donations")}
                className="text-sm font-semibold text-accent hover:underline"
              >
                Ledger
              </Link>
            }
          >
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Date</Th>
                    <Th>From</Th>
                    <Th align="right">Amount</Th>
                  </tr>
                </thead>
                <tbody>
                  {unreceipted.map((donation) => (
                    <tr key={donation.id}>
                      <Td>{shortDate(donation.date)}</Td>
                      <Td>{donation.householdName}</Td>
                      <Td align="right">{money(donation.amount)}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </Panel>
        ) : null}

        {/* Privacy SLA */}
        {can(session.role, "privacy.handle") && openRequests.length ? (
          <Panel
            title="Privacy requests, SLA running"
            action={
              <Link
                href={localePath(locale, "/admin/privacy-requests")}
                className="text-sm font-semibold text-accent hover:underline"
              >
                Queue
              </Link>
            }
          >
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Reference</Th>
                    <Th>Respond by</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {openRequests.map((request) => {
                    const daysLeft = Math.ceil(
                      (new Date(request.respondBy).getTime() - Date.now()) / 86_400_000,
                    );
                    return (
                      <tr key={request.id}>
                        <Td>
                          <span className="font-mono text-xs">{request.reference}</span>
                        </Td>
                        <Td>
                          {shortDate(request.respondBy)}
                          <span className="ml-2">
                            <Pill tone={daysLeft < 14 ? "bad" : daysLeft < 30 ? "warn" : "good"}>
                              {daysLeft}d
                            </Pill>
                          </span>
                        </Td>
                        <Td>{request.status.replace("_", " ")}</Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </TableWrap>
          </Panel>
        ) : null}

        {/* Short shifts */}
        {can(session.role, "volunteers.manage") && shortShifts.length ? (
          <Panel title="Shifts still short">
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Occasion</Th>
                    <Th>Role</Th>
                    <Th align="right">Filled</Th>
                  </tr>
                </thead>
                <tbody>
                  {shortShifts.map((shift) => {
                    const occasion = getOccasion(shift.occasionSlug);
                    return (
                      <tr key={shift.id}>
                        <Td>{occasion ? t(occasion.title, locale) : shift.occasionSlug}</Td>
                        <Td>{shift.role}</Td>
                        <Td align="right">
                          <Pill tone={shift.filled === 0 ? "bad" : "warn"}>
                            {shift.filled} / {shift.needed}
                          </Pill>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </TableWrap>
          </Panel>
        ) : null}
      </div>

      <p className="flex items-start gap-2 text-sm text-muted">
        <Icon.Info className="mt-0.5 h-4 w-4 shrink-0" />
        Figures above are computed from demo records, not from the live site.
      </p>
    </AdminPage>
  );
}
