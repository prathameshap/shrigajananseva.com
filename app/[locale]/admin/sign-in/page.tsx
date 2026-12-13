import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { Button, Card, Container } from "@/components/ui";
import { adminSignIn } from "@/lib/admin/actions";
import { adminEnabled, getAdminSession } from "@/lib/admin/session";
import { ROLES, ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/admin/types";
import { localePath } from "@/lib/i18n";
import { localeStaticParams, resolveLocale } from "@/lib/route";

export const generateStaticParams = localeStaticParams;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin sign-in",
  robots: { index: false, follow: false },
};

export default async function AdminSignInPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!adminEnabled()) notFound();

  const locale = await resolveLocale(params);
  if (await getAdminSession()) redirect(localePath(locale, "/admin"));

  return (
    <Container width="narrow">
      <div className="py-14 sm:py-20">
        <Card className="p-7 sm:p-9">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-saffron-600 text-sandal-50">
            <Icon.Lotus className="h-6 w-6" />
          </span>

          <h1 className="mt-5 font-display text-2xl text-heading">Admin console</h1>
          <p className="mt-2 text-muted">
            Shri Gajanan Seva — staff tooling.
          </p>

          <div className="mt-6 rounded-card border-2 border-kumkum-600 bg-kumkum-50 p-5">
            <p className="flex items-start gap-2.5 font-semibold text-kumkum-700">
              <Icon.Info className="mt-0.5 h-5 w-5 shrink-0" />
              There is no authentication here yet
            </p>
            <div className="mt-2.5 flex flex-col gap-2 text-sm text-kumkum-700">
              <p>
                Both fields may be left empty. Anything you type is accepted. This stands in
                for an IAM service that has not been connected.
              </p>
              <p>
                Every record in the console is invented demo data, and the whole site sits
                behind the pre-launch password. Both must stay true until real sign-in exists.
              </p>
            </div>
          </div>

          <form action={adminSignIn} className="mt-7 flex flex-col gap-4">
            <input type="hidden" name="locale" value={locale} />

            <label className="flex flex-col gap-1.5">
              <span className="font-semibold text-heading">
                Email <span className="font-normal text-muted">(optional)</span>
              </span>
              <input
                name="email"
                type="email"
                autoComplete="off"
                placeholder="leave blank, or anything at all"
                className="rounded-xl border border-hairline bg-surface px-4 py-2.5 text-body placeholder:text-ink-400"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-semibold text-heading">
                Password <span className="font-normal text-muted">(optional, not checked)</span>
              </span>
              <input
                name="password"
                type="password"
                autoComplete="off"
                placeholder="not validated"
                className="rounded-xl border border-hairline bg-surface px-4 py-2.5 text-body placeholder:text-ink-400"
              />
            </label>

            <fieldset className="flex flex-col gap-1.5">
              <label htmlFor="role" className="font-semibold text-heading">
                Sign in as
              </label>
              <select
                id="role"
                name="role"
                defaultValue="super_admin"
                className="rounded-xl border border-hairline bg-surface px-4 py-2.5 text-body"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]} — {ROLE_DESCRIPTIONS[role]}
                  </option>
                ))}
              </select>
              <span className="text-sm text-muted">
                Role-aware navigation is a requirement, so you pick a role here to review it.
                With an IAM connected this comes from the directory instead.
              </span>
            </fieldset>

            <Button type="submit" size="lg" className="mt-1 self-start">
              Enter console
            </Button>
          </form>
        </Card>
      </div>
    </Container>
  );
}
