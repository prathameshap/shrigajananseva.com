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
  money,
  shortDate,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { can, type GiftMethod } from "@/lib/admin/types";
import { localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Donation ledger",
  robots: { index: false, follow: false },
};

const METHOD_TONE: Record<GiftMethod, "good" | "neutral" | "info"> = {
  zelle: "good",
  check: "good",
  venmo: "neutral",
  cash: "neutral",
  card: "info",
  "in-kind": "info",
};

export default async function DonationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "donations.view");
  const query = await searchParams;
  const fund = typeof query.fund === "string" ? query.fund : "";

  const all = await adminRepo.listDonations();
  const donations = fund ? all.filter((d) => d.fundSlug === fund) : all;

  const total = donations.reduce((sum, d) => sum + d.amount, 0);
  const unreceipted = donations.filter((d) => !d.receiptIssued);
  const zeroFee = donations.filter((d) => d.method === "zelle" || d.method === "check");
  const funds = [...new Set(all.map((d) => d.fundSlug))].sort();

  return (
    <AdminPage
      title="Donation ledger"
      description="Every recorded gift, however it arrived."
      actions={
        can(session.role, "donations.record") ? (
          <Link
            href={localePath(locale, "/admin/donations/new")}
            className="rounded-full bg-saffron-600 px-4 py-2 text-sm font-semibold text-sandal-50 hover:bg-saffron-700"
          >
            Record a gift
          </Link>
        ) : undefined
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Total shown" value={money(total)} note={`${donations.length} gifts`} />
        <StatTile
          label="Receipts due"
          value={unreceipted.length}
          tone={unreceipted.length ? "warning" : "good"}
        />
        <StatTile
          label="Zero-fee channels"
          value={`${Math.round((zeroFee.length / Math.max(1, donations.length)) * 100)}%`}
          note="Zelle and check"
          tone="good"
        />
        <StatTile
          label="Average gift"
          value={money(donations.length ? total / donations.length : 0)}
        />
      </div>

      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-hairline bg-surface-raised p-4">
          <span className="text-sm font-semibold text-heading">Fund</span>
          <Link
            href={localePath(locale, "/admin/donations")}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
              fund ? "text-muted hover:text-heading" : "bg-saffron-600 text-sandal-50"
            }`}
          >
            All
          </Link>
          {funds.map((slug) => (
            <Link
              key={slug}
              href={localePath(locale, `/admin/donations?fund=${slug}`)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                fund === slug ? "bg-saffron-600 text-sandal-50" : "text-muted hover:text-heading"
              }`}
            >
              {slug}
            </Link>
          ))}
        </div>

        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Date</Th>
                <Th>From</Th>
                <Th>Fund</Th>
                <Th>Method</Th>
                <Th align="right">Amount</Th>
                <Th>Receipt</Th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => (
                <tr key={donation.id}>
                  <Td>{shortDate(donation.date)}</Td>
                  <Td>
                    {donation.householdId ? (
                      <Link
                        href={localePath(locale, `/admin/devotees/${donation.householdId}`)}
                        className="font-medium text-brand hover:underline"
                      >
                        {donation.householdName}
                      </Link>
                    ) : (
                      <span className="text-muted">{donation.householdName}</span>
                    )}
                    {donation.note ? (
                      <span className="block text-xs text-muted">{donation.note}</span>
                    ) : null}
                  </Td>
                  <Td>{donation.fundSlug}</Td>
                  <Td>
                    <Pill tone={METHOD_TONE[donation.method]}>{donation.method}</Pill>
                  </Td>
                  <Td align="right">{money(donation.amount)}</Td>
                  <Td>
                    {donation.receiptIssued ? (
                      <span className="font-mono text-xs">{donation.receiptNumber}</span>
                    ) : (
                      <Pill tone="warn">due</Pill>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      <NotWired>
        Export to CSV, receipt issue and reissue, and refund handling are designed but not
        connected — all three write, and the ledger needs the database first.
      </NotWired>
    </AdminPage>
  );
}
