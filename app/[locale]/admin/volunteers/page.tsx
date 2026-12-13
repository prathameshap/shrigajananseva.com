import type { Metadata } from "next";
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
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { getOccasion } from "@/lib/content";
import { t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Volunteer roster",
  robots: { index: false, follow: false },
};

export default async function VolunteersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  await requireAdmin(locale, "volunteers.manage");
  const shifts = await adminRepo.listShifts();

  const needed = shifts.reduce((sum, s) => sum + s.needed, 0);
  const filled = shifts.reduce((sum, s) => sum + s.filled, 0);
  const short = shifts.filter((s) => s.filled < s.needed);

  return (
    <AdminPage
      title="Volunteer roster"
      description="Shifts across upcoming occasions, and how many hands are still needed."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Places needed" value={needed} />
        <StatTile label="Filled" value={filled} tone={filled >= needed ? "good" : "neutral"} />
        <StatTile
          label="Short"
          value={needed - filled}
          tone={needed - filled > 0 ? "warning" : "good"}
        />
      </div>

      <Panel title="Shifts">
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Occasion</Th>
                <Th>Role</Th>
                <Th>Lead</Th>
                <Th align="right">Filled</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {shifts.map((shift) => {
                const occasion = getOccasion(shift.occasionSlug);
                const gap = shift.needed - shift.filled;
                return (
                  <tr key={shift.id}>
                    <Td>{occasion ? t(occasion.title, locale) : shift.occasionSlug}</Td>
                    <Td>{shift.role}</Td>
                    <Td>{shift.leadName}</Td>
                    <Td align="right">
                      {shift.filled} / {shift.needed}
                    </Td>
                    <Td>
                      {gap <= 0 ? (
                        <Pill tone="good">full</Pill>
                      ) : shift.filled === 0 ? (
                        <Pill tone="bad">nobody yet</Pill>
                      ) : (
                        <Pill tone="warn">{gap} short</Pill>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      {short.length ? (
        <p className="text-sm text-muted">
          {short.length} shift{short.length === 1 ? "" : "s"} still short. Volunteer signup is
          a Phase 2 item; until then these are filled by asking at the mandir and on WhatsApp.
        </p>
      ) : null}

      <NotWired>
        Creating shifts, assigning volunteers, verifying hours and issuing student
        service-hour letters are designed but not connected. Letters need a verification
        code a school can check with us, which means a database record per letter.
      </NotWired>
    </AdminPage>
  );
}
