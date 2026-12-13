/**
 * Admin console domain types.
 *
 * Roles and permissions are modelled properly here even though nothing
 * enforces them yet. When an IAM service is wired in, it supplies the role
 * and `can()` starts meaning something — no screen has to change.
 */

export const ROLES = [
  "super_admin",
  "admin_staff",
  "trustee",
  "treasurer",
  "event_coordinator",
  "content_editor",
  "volunteer_lead",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super admin",
  admin_staff: "Admin staff",
  trustee: "Trustee",
  treasurer: "Treasurer",
  event_coordinator: "Event coordinator",
  content_editor: "Content editor",
  volunteer_lead: "Volunteer lead",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  super_admin: "Everything, including audit log and data import.",
  admin_staff: "Devotees, households, privacy requests, scanner grants.",
  trustee: "Read-only across devotees, giving and reports.",
  treasurer: "Donation ledger, manual gifts, receipts, fund reporting.",
  event_coordinator: "Occasions, capacity, RSVP lists and check-in.",
  content_editor: "Occasion content and published copy.",
  volunteer_lead: "Volunteer rosters, shifts and hours verification.",
};

/** Every distinct thing the console can do. */
export type Permission =
  | "dashboard.view"
  | "devotees.view"
  | "devotees.edit"
  | "occasions.view"
  | "occasions.edit"
  | "rsvps.manage"
  | "checkin.operate"
  | "donations.view"
  | "donations.record"
  | "receipts.issue"
  | "reports.view"
  | "volunteers.manage"
  | "hours.verify"
  | "privacy.handle"
  | "audit.view"
  | "import.run";

const READ_ONLY_TRUSTEE: Permission[] = [
  "dashboard.view",
  "devotees.view",
  "occasions.view",
  "donations.view",
  "reports.view",
  "audit.view",
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  super_admin: [
    "dashboard.view",
    "devotees.view",
    "devotees.edit",
    "occasions.view",
    "occasions.edit",
    "rsvps.manage",
    "checkin.operate",
    "donations.view",
    "donations.record",
    "receipts.issue",
    "reports.view",
    "volunteers.manage",
    "hours.verify",
    "privacy.handle",
    "audit.view",
    "import.run",
  ],
  admin_staff: [
    "dashboard.view",
    "devotees.view",
    "devotees.edit",
    "occasions.view",
    "rsvps.manage",
    "checkin.operate",
    "privacy.handle",
    "hours.verify",
  ],
  trustee: READ_ONLY_TRUSTEE,
  treasurer: [
    "dashboard.view",
    "devotees.view",
    "donations.view",
    "donations.record",
    "receipts.issue",
    "reports.view",
  ],
  event_coordinator: [
    "dashboard.view",
    "devotees.view",
    "occasions.view",
    "occasions.edit",
    "rsvps.manage",
    "checkin.operate",
    "reports.view",
  ],
  content_editor: ["dashboard.view", "occasions.view", "occasions.edit"],
  volunteer_lead: [
    "dashboard.view",
    "devotees.view",
    "volunteers.manage",
    "hours.verify",
  ],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/** Trustees see figures but may not change them; the UI uses this to soften CTAs. */
export function isReadOnly(role: Role): boolean {
  return role === "trustee";
}

/* ------------------------------------------------------------------ records */

export type AdminHousehold = {
  id: string;
  name: string;
  primaryEmail: string;
  phone: string | null;
  memberCount: number;
  city: string;
  joinedOn: string;
  lastSeenOn: string | null;
  lifetimeGiving: number;
  tags: string[];
};

export type AdminRsvp = {
  id: string;
  occasionSlug: string;
  householdId: string;
  householdName: string;
  partySize: number;
  status: "confirmed" | "waitlisted" | "cancelled";
  checkedInAt: string | null;
  dietaryNotes?: string;
  ticketCode: string;
};

export type GiftMethod = "zelle" | "venmo" | "check" | "cash" | "card" | "in-kind";

export type AdminDonation = {
  id: string;
  date: string;
  householdId: string | null;
  householdName: string;
  amount: number;
  fundSlug: string;
  method: GiftMethod;
  receiptNumber: string | null;
  receiptIssued: boolean;
  note?: string;
};

export type PrivacyRequestStatus = "new" | "verifying" | "in_progress" | "closed";

export type AdminPrivacyRequest = {
  id: string;
  reference: string;
  name: string;
  email: string;
  rights: string[];
  receivedAt: string;
  acknowledgeBy: string;
  respondBy: string;
  status: PrivacyRequestStatus;
};

export type AuditEntry = {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail?: string;
};

export type VolunteerShift = {
  id: string;
  occasionSlug: string;
  role: string;
  needed: number;
  filled: number;
  leadName: string;
};

/**
 * Everything the console reads. One interface, so an IAM- and database-backed
 * implementation can replace the demo one without touching a single screen.
 */
export interface AdminRepository {
  listHouseholds(query?: string): Promise<AdminHousehold[]>;
  getHousehold(id: string): Promise<AdminHousehold | null>;
  listRsvps(occasionSlug?: string): Promise<AdminRsvp[]>;
  listDonations(): Promise<AdminDonation[]>;
  listPrivacyRequests(): Promise<AdminPrivacyRequest[]>;
  listAudit(): Promise<AuditEntry[]>;
  listShifts(): Promise<VolunteerShift[]>;
}
