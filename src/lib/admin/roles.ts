export const STAFF_ROLES = ["admin", "manager", "owner"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Admin",
  manager: "Manager",
  owner: "Team Owner",
};

export const ROLE_HELP: Record<StaffRole, string> = {
  admin: "Manages all content and the dashboard accounts.",
  manager: "Manages photos, fixtures, results, tournaments and players.",
  owner: "Manages photos, fixtures, results, tournaments and players.",
};

export const isStaffRole = (v: unknown): v is StaffRole => STAFF_ROLES.includes(v as StaffRole);
