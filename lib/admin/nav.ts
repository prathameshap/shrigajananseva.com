import type { Permission, Role } from "@/lib/admin/types";
import { can } from "@/lib/admin/types";

export type AdminNavItem = {
  href: string;
  label: string;
  permission: Permission;
  /** Rough grouping in the sidebar. */
  group: "overview" | "people" | "occasions" | "money" | "governance";
};

export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard", permission: "dashboard.view", group: "overview" },

  { href: "/admin/devotees", label: "Devotees & households", permission: "devotees.view", group: "people" },
  { href: "/admin/volunteers", label: "Volunteer roster", permission: "volunteers.manage", group: "people" },

  { href: "/admin/occasions", label: "Occasions", permission: "occasions.view", group: "occasions" },
  { href: "/admin/check-in", label: "Live check-in", permission: "checkin.operate", group: "occasions" },

  { href: "/admin/donations", label: "Donation ledger", permission: "donations.view", group: "money" },
  { href: "/admin/donations/new", label: "Record a gift", permission: "donations.record", group: "money" },
  { href: "/admin/reports", label: "Reports", permission: "reports.view", group: "money" },

  { href: "/admin/privacy-requests", label: "Privacy requests", permission: "privacy.handle", group: "governance" },
  { href: "/admin/audit", label: "Audit log", permission: "audit.view", group: "governance" },
];

export const GROUP_LABELS: Record<AdminNavItem["group"], string> = {
  overview: "Overview",
  people: "People",
  occasions: "Occasions",
  money: "Giving",
  governance: "Governance",
};

/** Only what this role may actually reach. */
export function navForRole(role: Role): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => can(role, item.permission));
}
