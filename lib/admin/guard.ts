import { notFound, redirect } from "next/navigation";
import { adminEnabled, getAdminSession, type AdminSession } from "@/lib/admin/session";
import { can, type Permission } from "@/lib/admin/types";

/**
 * Page guard for every admin screen.
 *
 * Note what this does and does not do. It checks that a session cookie
 * exists and that the role recorded in it carries the permission. It does
 * NOT verify who the person is, because sign-in accepts anything — that is
 * the IAM integration's job. Until then this is navigation hygiene, not a
 * security boundary.
 */
export async function requireAdmin(
  locale: string,
  permission?: Permission,
): Promise<AdminSession> {
  if (!adminEnabled()) notFound();

  const session = await getAdminSession();
  if (!session) redirect(`/${locale}/admin/sign-in`);

  // A role that cannot reach a screen is sent to the dashboard rather than
  // shown an error — it got here from a stale link or a typed URL.
  if (permission && !can(session.role, permission)) {
    redirect(`/${locale}/admin?denied=${permission}`);
  }

  return session;
}
