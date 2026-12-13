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
  EmptyRow,
  money,
  shortDate,
} from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { isReadOnly } from "@/lib/admin/types";
import { localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Devotees & households",
  robots: { index: false, follow: false },
};

export default async function DevoteesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "devotees.view");
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q : "";

  const households = await adminRepo.listHouseholds(q);

  return (
    <AdminPage
      title="Devotees & households"
      description="Search by name, email, city or tag."
    >
      <Panel>
        {/* GET form: the search term lands in the URL, so a result list is
            shareable and the back button behaves. */}
        <form className="flex flex-wrap gap-2 border-b border-hairline bg-surface-raised p-4">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search households…"
            aria-label="Search households"
            className="min-w-0 flex-1 rounded-lg border border-hairline bg-surface px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-saffron-600 px-4 py-2 text-sm font-semibold text-sandal-50 hover:bg-saffron-700"
          >
            Search
          </button>
          {q ? (
            <Link
              href={localePath(locale, "/admin/devotees")}
              className="rounded-lg border border-hairline px-4 py-2 text-sm font-semibold text-heading"
            >
              Clear
            </Link>
          ) : null}
          <span className="ml-auto self-center text-sm text-muted">
            {households.length} household{households.length === 1 ? "" : "s"}
          </span>
        </form>

        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Household</Th>
                <Th align="right">Members</Th>
                <Th>City</Th>
                <Th>Last attended</Th>
                <Th align="right">Lifetime giving</Th>
                <Th>Tags</Th>
              </tr>
            </thead>
            <tbody>
              {households.length === 0 ? (
                <EmptyRow colSpan={6}>No households match “{q}”.</EmptyRow>
              ) : (
                households.map((household) => (
                  <tr key={household.id}>
                    <Td>
                      <Link
                        href={localePath(locale, `/admin/devotees/${household.id}`)}
                        className="font-medium text-brand hover:underline"
                      >
                        {household.name}
                      </Link>
                      <span className="block text-xs text-muted">
                        {household.primaryEmail}
                      </span>
                    </Td>
                    <Td align="right">{household.memberCount}</Td>
                    <Td>{household.city}</Td>
                    <Td>
                      {household.lastSeenOn ? (
                        shortDate(household.lastSeenOn)
                      ) : (
                        <Pill tone="warn">never</Pill>
                      )}
                    </Td>
                    <Td align="right">{money(household.lifetimeGiving)}</Td>
                    <Td>
                      <span className="flex flex-wrap gap-1">
                        {household.tags.map((tag) => (
                          <Pill key={tag}>{tag}</Pill>
                        ))}
                      </span>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </TableWrap>
      </Panel>

      {isReadOnly(session.role) ? (
        <p className="text-sm text-muted">
          Your role is read-only. Editing and merging are available to admin staff.
        </p>
      ) : (
        <NotWired>
          Creating, editing and merging households is designed but not connected — these
          writes need the database. Duplicate detection and household merge are Phase 2.
        </NotWired>
      )}
    </AdminPage>
  );
}
