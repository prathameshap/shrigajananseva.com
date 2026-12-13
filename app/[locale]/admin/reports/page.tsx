import type { Metadata } from "next";
import {
  AdminPage,
  NotWired,
  Panel,
  StatTile,
  Table,
  TableWrap,
  Td,
  Th,
  money,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { funds } from "@/lib/content";
import { t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Reports",
  robots: { index: false, follow: false },
};

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  await requireAdmin(locale, "reports.view");

  const donations = await adminRepo.listDonations();
  const total = donations.reduce((sum, d) => sum + d.amount, 0);

  const fundTitle = new Map(funds.map((f) => [f.slug, t(f.title, locale)]));

  // Fund-wise breakdown, largest first.
  const byFund = [...new Set(donations.map((d) => d.fundSlug))]
    .map((slug) => {
      const rows = donations.filter((d) => d.fundSlug === slug);
      const amount = rows.reduce((sum, d) => sum + d.amount, 0);
      return { slug, amount, count: rows.length, share: total ? amount / total : 0 };
    })
    .sort((a, b) => b.amount - a.amount);

  const byMethod = [...new Set(donations.map((d) => d.method))]
    .map((method) => {
      const rows = donations.filter((d) => d.method === method);
      const amount = rows.reduce((sum, d) => sum + d.amount, 0);
      return { method, amount, count: rows.length, share: total ? amount / total : 0 };
    })
    .sort((a, b) => b.amount - a.amount);

  const zeroFeeShare = byMethod
    .filter((m) => m.method === "zelle" || m.method === "check")
    .reduce((sum, m) => sum + m.share, 0);

  return (
    <AdminPage
      title="Reports"
      description="Fund-wise and channel-wise giving. The figures a trustee meeting actually asks for."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Total recorded" value={money(total)} note={`${donations.length} gifts`} />
        <StatTile
          label="Via zero-fee channels"
          value={`${Math.round(zeroFeeShare * 100)}%`}
          note="Zelle and check"
          tone="good"
        />
        <StatTile label="Funds in use" value={byFund.length} />
      </div>

      <Panel title="By fund">
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Fund</Th>
                <Th align="right">Gifts</Th>
                <Th align="right">Amount</Th>
                <Th>Share</Th>
              </tr>
            </thead>
            <tbody>
              {byFund.map((row) => (
                <tr key={row.slug}>
                  <Td>{fundTitle.get(row.slug) ?? row.slug}</Td>
                  <Td align="right">{row.count}</Td>
                  <Td align="right">{money(row.amount)}</Td>
                  <Td>
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-28 overflow-hidden rounded-full bg-surface-raised"
                        role="img"
                        aria-label={`${Math.round(row.share * 100)} percent`}
                      >
                        <span
                          className="block h-full rounded-full bg-saffron-500"
                          style={{ width: `${Math.max(2, row.share * 100)}%` }}
                        />
                      </span>
                      <span className="text-xs tabular-nums text-muted">
                        {Math.round(row.share * 100)}%
                      </span>
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      <Panel title="By channel">
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Method</Th>
                <Th align="right">Gifts</Th>
                <Th align="right">Amount</Th>
                <Th>Processing cost</Th>
              </tr>
            </thead>
            <tbody>
              {byMethod.map((row) => {
                // 2.9% + 30c is the usual US card rate; everything else is free to us.
                const fee =
                  row.method === "card" ? row.amount * 0.029 + row.count * 0.3 : 0;
                return (
                  <tr key={row.method}>
                    <Td>{row.method}</Td>
                    <Td align="right">{row.count}</Td>
                    <Td align="right">{money(row.amount)}</Td>
                    <Td>
                      {fee > 0 ? (
                        <span className="text-kumkum-600">−{money(fee)}</span>
                      ) : (
                        <span className="text-tulsi-600">no fee</span>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      <NotWired>
        Date-range selection, CSV export and scheduled delivery to trustees are designed but
        not connected. Attendance and volunteer-hour reporting join these once those tables
        exist.
      </NotWired>
    </AdminPage>
  );
}
