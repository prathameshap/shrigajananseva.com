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
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Audit log",
  robots: { index: false, follow: false },
};

export default async function AuditPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  await requireAdmin(locale, "audit.view");
  const entries = await adminRepo.listAudit();

  return (
    <AdminPage
      title="Audit log"
      description="Who changed what, and when. Append-only by design."
    >
      <Panel>
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>When</Th>
                <Th>Actor</Th>
                <Th>Action</Th>
                <Th>Target</Th>
                <Th>Detail</Th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <Td>
                    <span className="whitespace-nowrap">
                      {new Intl.DateTimeFormat("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(entry.at))}
                    </span>
                  </Td>
                  <Td>
                    <span className="font-mono text-xs">{entry.actor}</span>
                  </Td>
                  <Td>
                    <Pill tone={entry.action.startsWith("privacy") ? "warn" : "info"}>
                      {entry.action}
                    </Pill>
                  </Td>
                  <Td>
                    <span className="font-mono text-xs">{entry.target}</span>
                  </Td>
                  <Td className="text-xs">{entry.detail ?? "—"}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      <NotWired>
        Entries shown are demo records. Real audit logging has to be written by the same
        transaction that makes the change, or it will drift from reality — that is part of
        the database work, not a screen to be added later.
      </NotWired>
    </AdminPage>
  );
}
