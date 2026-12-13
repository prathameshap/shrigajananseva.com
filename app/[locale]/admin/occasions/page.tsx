import type { Metadata } from "next";
import Link from "next/link";
import {
  AdminPage,
  NotWired,
  Panel,
  Pill,
  Table,
  TableWrap,
  Td,
  Th,
  shortDate,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { can } from "@/lib/admin/types";
import { occasions } from "@/lib/content";
import { localePath, t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Occasions",
  robots: { index: false, follow: false },
};

export default async function AdminOccasionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "occasions.view");
  const rsvps = await adminRepo.listRsvps();
  const now = new Date();

  const ordered = [
    ...occasions.filter((o) => new Date(o.end) >= now),
    ...occasions.filter((o) => new Date(o.end) < now).reverse(),
  ];

  return (
    <AdminPage
      title="Occasions"
      description="Capacity, registrations and publication state for every occasion."
    >
      <Panel>
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Occasion</Th>
                <Th>Date</Th>
                <Th>Type</Th>
                <Th align="right">Booked</Th>
                <Th align="right">Capacity</Th>
                <Th>Registration</Th>
              </tr>
            </thead>
            <tbody>
              {ordered.map((occasion) => {
                const booked = rsvps
                  .filter((r) => r.occasionSlug === occasion.slug && r.status === "confirmed")
                  .reduce((sum, r) => sum + r.partySize, 0);
                const waitlisted = rsvps.filter(
                  (r) => r.occasionSlug === occasion.slug && r.status === "waitlisted",
                ).length;
                const isPast = new Date(occasion.end) < now;

                return (
                  <tr key={occasion.slug} className={isPast ? "opacity-60" : undefined}>
                    <Td>
                      <Link
                        href={localePath(locale, `/admin/occasions/${occasion.slug}`)}
                        className="font-medium text-brand hover:underline"
                      >
                        {t(occasion.title, locale)}
                      </Link>
                      {waitlisted > 0 ? (
                        <span className="ml-2">
                          <Pill tone="warn">{waitlisted} waitlisted</Pill>
                        </span>
                      ) : null}
                    </Td>
                    <Td>
                      {shortDate(occasion.start)}
                      {!occasion.dateConfirmed ? (
                        <span className="ml-2">
                          <Pill tone="warn">unconfirmed</Pill>
                        </span>
                      ) : null}
                    </Td>
                    <Td>{occasion.type}</Td>
                    <Td align="right">{booked}</Td>
                    <Td align="right">{occasion.capacity ?? "uncapped"}</Td>
                    <Td>
                      {isPast ? (
                        <Pill>past</Pill>
                      ) : occasion.rsvpOpen ? (
                        <Pill tone="good">open</Pill>
                      ) : (
                        <Pill>closed</Pill>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      {can(session.role, "occasions.edit") ? (
        <NotWired>
          Occasions are currently edited in{" "}
          <code className="rounded bg-surface-raised px-1.5 py-0.5">
            content/data/occasions.json
          </code>{" "}
          and published by deploy. Bilingual in-console editing with scheduled publish is
          designed but needs the database.
        </NotWired>
      ) : null}
    </AdminPage>
  );
}
