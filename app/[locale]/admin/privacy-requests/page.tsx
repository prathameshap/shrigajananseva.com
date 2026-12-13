import type { Metadata } from "next";
import {
  AdminPage,
  NotWired,
  Panel,
  Pill,
  Table,
  TableWrap,
  Td,
  Th,
  EmptyRow,
  shortDate,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Privacy requests",
  robots: { index: false, follow: false },
};

/**
 * CCPA/CPRA rights queue.
 *
 * The SLA columns are the point. Acknowledge within 10 business days,
 * respond within 45 calendar days, one 45-day extension permitted if the
 * requester is told beforehand. Missing those is a statutory failure, so
 * the countdown is shown rather than buried.
 */
export default async function PrivacyRequestsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  await requireAdmin(locale, "privacy.handle");

  const requests = await adminRepo.listPrivacyRequests();
  const open = requests.filter((r) => r.status !== "closed");
  const closed = requests.filter((r) => r.status === "closed");

  const daysUntil = (iso: string) =>
    Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);

  return (
    <AdminPage
      title="Privacy requests"
      description="Statutory clocks run from the day a request arrives. Acknowledge within 10 business days; respond within 45 calendar days."
    >
      <Panel title={`Open (${open.length})`}>
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Reference</Th>
                <Th>Requester</Th>
                <Th>Asking for</Th>
                <Th>Acknowledge by</Th>
                <Th>Respond by</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {open.length === 0 ? (
                <EmptyRow colSpan={6}>Nothing outstanding.</EmptyRow>
              ) : (
                open.map((request) => {
                  const ackDays = daysUntil(request.acknowledgeBy);
                  const respDays = daysUntil(request.respondBy);
                  return (
                    <tr key={request.id}>
                      <Td>
                        <span className="font-mono text-xs">{request.reference}</span>
                        <span className="block text-xs text-muted">
                          received {shortDate(request.receivedAt)}
                        </span>
                      </Td>
                      <Td>
                        {request.name}
                        <span className="block text-xs text-muted">{request.email}</span>
                      </Td>
                      <Td>
                        <span className="flex flex-wrap gap-1">
                          {request.rights.map((right) => (
                            <Pill key={right} tone={right === "delete" ? "bad" : "info"}>
                              {right}
                            </Pill>
                          ))}
                        </span>
                      </Td>
                      <Td>
                        {shortDate(request.acknowledgeBy)}
                        <span className="ml-2">
                          <Pill tone={ackDays < 0 ? "bad" : ackDays < 4 ? "warn" : "good"}>
                            {ackDays < 0 ? `${Math.abs(ackDays)}d overdue` : `${ackDays}d`}
                          </Pill>
                        </span>
                      </Td>
                      <Td>
                        {shortDate(request.respondBy)}
                        <span className="ml-2">
                          <Pill tone={respDays < 0 ? "bad" : respDays < 14 ? "warn" : "good"}>
                            {respDays < 0 ? `${Math.abs(respDays)}d overdue` : `${respDays}d`}
                          </Pill>
                        </span>
                      </Td>
                      <Td>{request.status.replace("_", " ")}</Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      {closed.length ? (
        <Panel title={`Closed (${closed.length})`}>
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Reference</Th>
                  <Th>Requester</Th>
                  <Th>Asked for</Th>
                  <Th>Received</Th>
                </tr>
              </thead>
              <tbody>
                {closed.map((request) => (
                  <tr key={request.id} className="opacity-70">
                    <Td>
                      <span className="font-mono text-xs">{request.reference}</span>
                    </Td>
                    <Td>{request.name}</Td>
                    <Td>{request.rights.join(", ")}</Td>
                    <Td>{shortDate(request.receivedAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        </Panel>
      ) : null}

      <NotWired>
        Advancing status, recording identity verification, generating the data export and
        logging the response are designed but not connected. Note that deletion must respect
        the seven-year retention on donation records — the response has to say what was kept
        and why.
      </NotWired>
    </AdminPage>
  );
}
