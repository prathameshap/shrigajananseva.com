import { cookies } from "next/headers";
import { DemoAdminRepository } from "@/lib/admin/demo-repository";
import type { AdminRepository, Role } from "@/lib/admin/types";
import { ROLES } from "@/lib/admin/types";

export const adminRepo: AdminRepository = new DemoAdminRepository();

export const ADMIN_COOKIE = "sgs_admin_session";

export type AdminSession = {
  email: string;
  role: Role;
};

/**
 * Admin session — NOT AUTHENTICATION.
 *
 * By instruction, sign-in accepts anything including an empty email and
 * password, pending an IAM service. This cookie therefore records a stated
 * identity and a chosen role; it proves nothing and protects nothing.
 *
 * Three things keep that from being dangerous today:
 *   1. Every record the console can reach is invented demo data.
 *   2. The whole site sits behind the SITE_PASSWORD gate until launch.
 *   3. ADMIN_ENABLED=false removes the routes entirely.
 *
 * All three must still be true at launch, or the console must be behind real
 * auth first. See the banner on every admin screen.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const raw = store.get(ADMIN_COOKIE)?.value;
  if (!raw) return null;

  const [email = "", role = ""] = raw.split("|");
  return {
    email,
    role: (ROLES as readonly string[]).includes(role) ? (role as Role) : "super_admin",
  };
}

/**
 * Kill switch. Set ADMIN_ENABLED=false to 404 the console in a given
 * environment — defence in depth while there is no real login.
 */
export function adminEnabled(): boolean {
  return process.env.ADMIN_ENABLED !== "false";
}
