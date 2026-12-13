import { notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Container } from "@/components/ui";
import { AdminNav, type NavGroup } from "@/components/admin/AdminNav";
import { RoleSwitcher } from "@/components/admin/RoleSwitcher";
import { adminSignOut } from "@/lib/admin/actions";
import { adminEnabled, getAdminSession } from "@/lib/admin/session";
import { GROUP_LABELS, navForRole } from "@/lib/admin/nav";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/admin/types";
import { localePath } from "@/lib/i18n";
import { resolveLocale } from "@/lib/route";

/** Per-session and never cacheable. */
export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Environment kill switch, checked before anything renders.
  if (!adminEnabled()) notFound();

  const locale = await resolveLocale(params);
  const session = await getAdminSession();

  // The sign-in screen renders bare, inside this layout but without chrome.
  if (!session) return <div className="bg-surface-raised">{children}</div>;

  const items = navForRole(session.role);
  const groups: NavGroup[] = (
    ["overview", "people", "occasions", "money", "governance"] as const
  )
    .map((group) => ({
      label: GROUP_LABELS[group],
      items: items
        .filter((item) => item.group === group)
        .map((item) => ({ href: localePath(locale, item.href), label: item.label })),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="min-h-screen bg-surface-raised">
      {/*
        Unmissable by design. An admin console with no authentication must
        never be mistaken for a secured one — least of all by whoever deploys
        it. This banner goes when real auth lands, and not before.
      */}
      <div className="border-b-2 border-kumkum-600 bg-kumkum-700 text-sandal-50">
        <Container width="wide">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
            <Icon.Info className="h-5 w-5 shrink-0" />
            <strong className="font-semibold">
              No authentication — sign-in accepts any credentials, including none.
            </strong>
            <span className="text-sandal-200">
              All records shown are invented demo data. Wire an IAM service before this
              console touches anything real.
            </span>
          </p>
        </Container>
      </div>

      <Container width="wide">
        <div className="flex flex-col gap-8 py-6 lg:flex-row lg:gap-10">
          <aside className="lg:w-60 lg:shrink-0">
            <div className="lg:sticky lg:top-6">
              <Link
                href={localePath(locale, "/admin")}
                className="flex items-center gap-2 px-3 font-display text-lg text-heading"
              >
                <Icon.Lotus className="h-5 w-5 text-saffron-600" />
                Admin console
              </Link>

              <div className="mt-4 rounded-card border border-hairline bg-surface p-3">
                <p className="text-sm font-semibold text-heading">
                  {session.email || "(no email given)"}
                </p>
                <p className="mt-0.5 text-xs text-muted">{ROLE_LABELS[session.role]}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {ROLE_DESCRIPTIONS[session.role]}
                </p>
              </div>

              <div className="mt-5">
                <AdminNav groups={groups} />
              </div>

              <form action={adminSignOut} className="mt-6 px-3">
                <input type="hidden" name="locale" value={locale} />
                <button
                  type="submit"
                  className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm font-semibold text-heading hover:border-saffron-400"
                >
                  Sign out
                </button>
              </form>

              <Link
                href={localePath(locale, "/")}
                className="mt-3 block px-3 text-xs text-muted hover:text-accent"
              >
                ← Back to the public site
              </Link>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-5 flex justify-end">
              <RoleSwitcher role={session.role} locale={locale} />
            </div>
            {children}
          </div>
        </div>
      </Container>
    </div>
  );
}
