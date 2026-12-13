import type { Metadata } from "next";
import Link from "next/link";
import { AdminPage, NotWired, Panel } from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/guard";
import { adminRepo } from "@/lib/admin/session";
import { funds } from "@/lib/content";
import { localePath, t } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Record a gift",
  robots: { index: false, follow: false },
};

/**
 * Manual gift entry — the treasurer's main screen.
 *
 * Most giving at this mandir arrives by Zelle, check or cash, so it is
 * entered by hand rather than captured by a processor. The form is complete
 * and validates client-side; submit is disabled because there is nowhere to
 * write yet.
 */
export default async function NewDonationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  await requireAdmin(locale, "donations.record");
  const households = await adminRepo.listHouseholds();

  const field =
    "w-full rounded-xl border border-hairline bg-surface px-4 py-2.5 text-body disabled:opacity-60";

  return (
    <AdminPage
      title="Record a gift"
      description="For Zelle, Venmo, check, cash and in-kind donations that arrive outside a payment processor."
      actions={
        <Link
          href={localePath(locale, "/admin/donations")}
          className="rounded-full border border-hairline bg-surface px-4 py-2 text-sm font-semibold text-heading"
        >
          ← Ledger
        </Link>
      }
    >
      <Panel title="Gift details">
        <form className="flex flex-col gap-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-heading">Date received</span>
              <input type="date" disabled className={field} />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-heading">Amount (USD)</span>
              <input type="number" min={1} step="0.01" placeholder="0.00" disabled className={field} />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-heading">Method</span>
              <select disabled className={field} defaultValue="zelle">
                <option value="zelle">Zelle</option>
                <option value="check">Check</option>
                <option value="venmo">Venmo</option>
                <option value="cash">Cash</option>
                <option value="in-kind">In kind</option>
                <option value="card">Card</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-heading">Fund</span>
              <select disabled className={field} defaultValue="general">
                {funds.map((fund) => (
                  <option key={fund.slug} value={fund.slug}>
                    {t(fund.title, locale)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-heading">Household</span>
            <input
              list="household-options"
              placeholder="Start typing a name or email…"
              disabled
              className={field}
            />
            <datalist id="household-options">
              {households.map((household) => (
                <option key={household.id} value={household.name}>
                  {household.primaryEmail}
                </option>
              ))}
            </datalist>
            <span className="text-sm text-muted">
              Leave blank for an anonymous gift, such as the donation box. Fuzzy matching
              against existing households arrives with the database.
            </span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-heading">
              Note <span className="font-normal text-muted">(optional)</span>
            </span>
            <textarea
              rows={3}
              disabled
              placeholder="Check number, in-kind valuation basis, or anything the ledger should carry."
              className={field}
            />
          </label>

          <label className="flex items-start gap-2.5">
            <input type="checkbox" disabled defaultChecked className="mt-1 h-4 w-4" />
            <span className="text-sm text-body">
              Issue a receipt immediately
              <span className="mt-0.5 block text-muted">
                In-kind gifts get an acknowledgement without a stated value — the donor
                determines valuation, not us.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap gap-3 border-t border-hairline pt-5">
            <button
              type="submit"
              disabled
              className="cursor-not-allowed rounded-full bg-saffron-600 px-6 py-2.5 font-semibold text-sandal-50 opacity-55"
            >
              Record gift
            </button>
            <Link
              href={localePath(locale, "/admin/donations")}
              className="rounded-full border border-hairline px-6 py-2.5 font-semibold text-heading"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Panel>

      <NotWired>
        The form is complete; submit is disabled because there is nowhere to write. Wiring
        this needs the donations table plus receipt numbering, which must be gapless and
        sequential for audit.
      </NotWired>
    </AdminPage>
  );
}
