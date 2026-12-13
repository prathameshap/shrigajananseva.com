"use client";

import { usePathname } from "next/navigation";
import { adminSwitchRole } from "@/lib/admin/actions";
import { ROLES, ROLE_LABELS, type Role } from "@/lib/admin/types";

/**
 * Switch role in place.
 *
 * Exists because role-aware navigation is a Phase M requirement, and without
 * an IAM there is otherwise no way for a trustee to check that a treasurer
 * sees the ledger and a content editor does not. It disappears the moment
 * real roles arrive from the IAM.
 */
export function RoleSwitcher({ role, locale }: { role: Role; locale: string }) {
  const pathname = usePathname();

  return (
    <form action={adminSwitchRole} className="flex items-center gap-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={pathname} />
      <label htmlFor="role-switch" className="text-xs font-semibold text-muted">
        Viewing as
      </label>
      <select
        id="role-switch"
        name="role"
        defaultValue={role}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-sm font-medium text-body"
      >
        {ROLES.map((value) => (
          <option key={value} value={value}>
            {ROLE_LABELS[value]}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="rounded-lg border border-hairline px-2 py-1 text-sm">
          Switch
        </button>
      </noscript>
    </form>
  );
}
