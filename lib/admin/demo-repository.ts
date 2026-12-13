/**
 * Demonstration data for the admin console.
 *
 * EVERY RECORD BELOW IS INVENTED. No real devotee, donation or request is
 * represented here. Names are deliberately generic ("Household A") rather
 * than plausible-sounding, so nobody can mistake a screenshot of this for
 * real congregation data.
 *
 * Replacing this with a database-backed `AdminRepository` is the next phase.
 */

import type {
  AdminDonation,
  AdminHousehold,
  AdminPrivacyRequest,
  AdminRepository,
  AdminRsvp,
  AuditEntry,
  VolunteerShift,
} from "@/lib/admin/types";

const HOUSEHOLDS: AdminHousehold[] = [
  {
    id: "hh_001",
    name: "Household A (demo)",
    primaryEmail: "household-a@example.invalid",
    phone: "(408) 555-0101",
    memberCount: 4,
    city: "San Jose",
    joinedOn: "2022-03-14",
    lastSeenOn: "2026-08-17",
    lifetimeGiving: 1_840,
    tags: ["monthly giver", "volunteer"],
  },
  {
    id: "hh_002",
    name: "Household B (demo)",
    primaryEmail: "household-b@example.invalid",
    phone: "(408) 555-0102",
    memberCount: 2,
    city: "Fremont",
    joinedOn: "2023-07-02",
    lastSeenOn: "2026-09-06",
    lifetimeGiving: 612,
    tags: ["newsletter"],
  },
  {
    id: "hh_003",
    name: "Household C (demo)",
    primaryEmail: "household-c@example.invalid",
    phone: null,
    memberCount: 6,
    city: "Santa Clara",
    joinedOn: "2019-11-20",
    lastSeenOn: "2026-08-17",
    lifetimeGiving: 7_205,
    tags: ["utsav sponsor", "trustee contact"],
  },
  {
    id: "hh_004",
    name: "Household D (demo)",
    primaryEmail: "household-d@example.invalid",
    phone: "(408) 555-0104",
    memberCount: 3,
    city: "Sunnyvale",
    joinedOn: "2025-01-09",
    lastSeenOn: null,
    lifetimeGiving: 0,
    tags: ["never attended"],
  },
  {
    id: "hh_005",
    name: "Household E (demo)",
    primaryEmail: "household-e@example.invalid",
    phone: "(650) 555-0105",
    memberCount: 5,
    city: "Milpitas",
    joinedOn: "2021-06-30",
    lastSeenOn: "2026-07-12",
    lifetimeGiving: 2_430,
    tags: ["annadan", "volunteer"],
  },
  {
    id: "hh_006",
    name: "Household F (demo)",
    primaryEmail: "household-f@example.invalid",
    phone: "(408) 555-0106",
    memberCount: 1,
    city: "San Jose",
    joinedOn: "2024-09-15",
    lastSeenOn: "2026-09-06",
    lifetimeGiving: 306,
    tags: ["student volunteer"],
  },
];

const RSVPS: AdminRsvp[] = [
  {
    id: "rsvp_01",
    occasionSlug: "monthly-upasana-october-2026",
    householdId: "hh_001",
    householdName: "Household A (demo)",
    partySize: 3,
    status: "confirmed",
    checkedInAt: null,
    dietaryNotes: "One guest needs a chair rather than floor seating.",
    ticketCode: "SGS-UPA-26X4K9",
  },
  {
    id: "rsvp_02",
    occasionSlug: "monthly-upasana-october-2026",
    householdId: "hh_003",
    householdName: "Household C (demo)",
    partySize: 6,
    status: "confirmed",
    checkedInAt: null,
    ticketCode: "SGS-UPA-55QT12",
  },
  {
    id: "rsvp_03",
    occasionSlug: "monthly-upasana-october-2026",
    householdId: "hh_005",
    householdName: "Household E (demo)",
    partySize: 4,
    status: "waitlisted",
    checkedInAt: null,
    ticketCode: "SGS-UPA-88LM03",
  },
  {
    id: "rsvp_04",
    occasionSlug: "winter-blanket-distribution-2026",
    householdId: "hh_001",
    householdName: "Household A (demo)",
    partySize: 2,
    status: "confirmed",
    checkedInAt: null,
    ticketCode: "SGS-BLK-73PM21",
  },
  {
    id: "rsvp_05",
    occasionSlug: "winter-blanket-distribution-2026",
    householdId: "hh_006",
    householdName: "Household F (demo)",
    partySize: 1,
    status: "confirmed",
    checkedInAt: null,
    ticketCode: "SGS-BLK-19ZR45",
  },
  {
    id: "rsvp_06",
    occasionSlug: "winter-blanket-distribution-2026",
    householdId: "hh_002",
    householdName: "Household B (demo)",
    partySize: 2,
    status: "cancelled",
    checkedInAt: null,
    ticketCode: "SGS-BLK-62WF77",
  },
];

const DONATIONS: AdminDonation[] = [
  {
    id: "don_01",
    date: "2026-09-06",
    householdId: "hh_003",
    householdName: "Household C (demo)",
    amount: 1_008,
    fundSlug: "utsav",
    method: "check",
    receiptNumber: "SGS-2026-0461",
    receiptIssued: true,
  },
  {
    id: "don_02",
    date: "2026-09-01",
    householdId: "hh_001",
    householdName: "Household A (demo)",
    amount: 51,
    fundSlug: "general",
    method: "zelle",
    receiptNumber: "SGS-2026-0455",
    receiptIssued: true,
    note: "Monthly recurring",
  },
  {
    id: "don_03",
    date: "2026-08-28",
    householdId: "hh_005",
    householdName: "Household E (demo)",
    amount: 251,
    fundSlug: "annadan",
    method: "venmo",
    receiptNumber: null,
    receiptIssued: false,
  },
  {
    id: "don_04",
    date: "2026-08-17",
    householdId: null,
    householdName: "Anonymous (donation box)",
    amount: 420,
    fundSlug: "general",
    method: "cash",
    receiptNumber: null,
    receiptIssued: false,
    note: "Rishi Panchami collection",
  },
  {
    id: "don_05",
    date: "2026-08-15",
    householdId: "hh_006",
    householdName: "Household F (demo)",
    amount: 41,
    fundSlug: "school-supplies",
    method: "zelle",
    receiptNumber: "SGS-2026-0431",
    receiptIssued: true,
  },
  {
    id: "don_06",
    date: "2026-07-12",
    householdId: "hh_003",
    householdName: "Household C (demo)",
    amount: 2_500,
    fundSlug: "general",
    method: "in-kind",
    receiptNumber: "SGS-2026-0388",
    receiptIssued: true,
    note: "Sound equipment, valued by two independent quotes",
  },
  {
    id: "don_07",
    date: "2026-07-01",
    householdId: "hh_001",
    householdName: "Household A (demo)",
    amount: 51,
    fundSlug: "general",
    method: "zelle",
    receiptNumber: "SGS-2026-0370",
    receiptIssued: true,
    note: "Monthly recurring",
  },
];

const PRIVACY_REQUESTS: AdminPrivacyRequest[] = [
  {
    id: "pr_01",
    reference: "SGS-20260915-4F2A",
    name: "Requester A (demo)",
    email: "requester-a@example.invalid",
    rights: ["access", "correct"],
    receivedAt: "2026-09-15",
    acknowledgeBy: "2026-09-29",
    respondBy: "2026-10-30",
    status: "in_progress",
  },
  {
    id: "pr_02",
    reference: "SGS-20260918-9C11",
    name: "Requester B (demo)",
    email: "requester-b@example.invalid",
    rights: ["delete"],
    receivedAt: "2026-09-18",
    acknowledgeBy: "2026-10-02",
    respondBy: "2026-11-02",
    status: "new",
  },
  {
    id: "pr_03",
    reference: "SGS-20260801-2B77",
    name: "Requester C (demo)",
    email: "requester-c@example.invalid",
    rights: ["know"],
    receivedAt: "2026-08-01",
    acknowledgeBy: "2026-08-15",
    respondBy: "2026-09-15",
    status: "closed",
  },
];

const AUDIT: AuditEntry[] = [
  {
    id: "a_01",
    at: "2026-09-19T18:42:00Z",
    actor: "demo.admin",
    action: "donation.create",
    target: "don_03",
    detail: "Manual gift entry, Venmo $251 to annadan",
  },
  {
    id: "a_02",
    at: "2026-09-19T17:10:00Z",
    actor: "demo.admin",
    action: "rsvp.waitlist",
    target: "rsvp_03",
    detail: "Moved to waitlist, capacity reached",
  },
  {
    id: "a_03",
    at: "2026-09-18T22:05:00Z",
    actor: "demo.admin",
    action: "privacy.open",
    target: "SGS-20260918-9C11",
    detail: "Deletion request logged, SLA clock started",
  },
  {
    id: "a_04",
    at: "2026-09-17T15:30:00Z",
    actor: "demo.admin",
    action: "receipt.issue",
    target: "SGS-2026-0461",
    detail: "Receipt issued for $1,008 utsav sponsorship",
  },
  {
    id: "a_05",
    at: "2026-09-16T09:12:00Z",
    actor: "demo.admin",
    action: "household.edit",
    target: "hh_004",
    detail: "Contact email corrected",
  },
];

const SHIFTS: VolunteerShift[] = [
  {
    id: "sh_01",
    occasionSlug: "winter-blanket-distribution-2026",
    role: "Kit packing",
    needed: 15,
    filled: 9,
    leadName: "Lead A (demo)",
  },
  {
    id: "sh_02",
    occasionSlug: "winter-blanket-distribution-2026",
    role: "Distribution drivers",
    needed: 6,
    filled: 2,
    leadName: "Lead B (demo)",
  },
  {
    id: "sh_03",
    occasionSlug: "monthly-upasana-october-2026",
    role: "Prasad service",
    needed: 4,
    filled: 4,
    leadName: "Lead C (demo)",
  },
  {
    id: "sh_04",
    occasionSlug: "monthly-upasana-october-2026",
    role: "Setup and cleanup",
    needed: 6,
    filled: 1,
    leadName: "Lead C (demo)",
  },
];

export class DemoAdminRepository implements AdminRepository {
  async listHouseholds(query?: string): Promise<AdminHousehold[]> {
    if (!query?.trim()) return HOUSEHOLDS;
    const needle = query.trim().toLowerCase();
    return HOUSEHOLDS.filter((household) =>
      [household.name, household.primaryEmail, household.city, ...household.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }

  async getHousehold(id: string) {
    return HOUSEHOLDS.find((household) => household.id === id) ?? null;
  }

  async listRsvps(occasionSlug?: string) {
    return occasionSlug ? RSVPS.filter((r) => r.occasionSlug === occasionSlug) : RSVPS;
  }

  async listDonations() {
    return DONATIONS;
  }

  async listPrivacyRequests() {
    return PRIVACY_REQUESTS;
  }

  async listAudit() {
    return AUDIT;
  }

  async listShifts() {
    return SHIFTS;
  }
}
