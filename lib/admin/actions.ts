"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE } from "@/lib/admin/session";
import { ROLES, type Role } from "@/lib/admin/types";

/**
 * Demo sign-in. Accepts anything, including an empty email and password,
 * by instruction — real credentials arrive with the IAM integration.
 *
 * The role is chosen at sign-in rather than looked up, which makes the
 * role-aware navigation reviewable before any IAM exists.
 */
export async function adminSignIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const requested = String(formData.get("role") ?? "");
  const locale = String(formData.get("locale") ?? "en");

  const role: Role = (ROLES as readonly string[]).includes(requested)
    ? (requested as Role)
    : "super_admin";

  const store = await cookies();
  store.set(ADMIN_COOKIE, `${email}|${role}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  redirect(`/${locale}/admin`);
}

export async function adminSignOut(formData: FormData) {
  const locale = String(formData.get("locale") ?? "en");
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect(`/${locale}/admin/sign-in`);
}

/** Switch role without signing out — for reviewing role-aware behaviour. */
export async function adminSwitchRole(formData: FormData) {
  const requested = String(formData.get("role") ?? "");
  const locale = String(formData.get("locale") ?? "en");
  const next = String(formData.get("next") ?? `/${locale}/admin`);

  const store = await cookies();
  const current = store.get(ADMIN_COOKIE)?.value ?? "|super_admin";
  const email = current.split("|")[0] ?? "";

  const role: Role = (ROLES as readonly string[]).includes(requested)
    ? (requested as Role)
    : "super_admin";

  store.set(ADMIN_COOKIE, `${email}|${role}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  redirect(next);
}
