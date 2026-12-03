import type { Division } from "../../design-system";

export type VolunteerDivision = "media_design" | "administration";

export type Position =
  | "ketua_tim"
  | "sekretaris"
  | "ketua_hospitality"
  | "ketua_media_design"
  | "ketua_administration"
  | "member"
  | "staff";

export type Role = "team_lead" | "secretary" | "hospitality_head" | "division_head" | "member" | "staff";

export interface Volunteer {
  readonly id: string;
  readonly name: string;
  readonly username: string;
  readonly email: string;
  readonly nim: string | null;
  readonly division: VolunteerDivision;
  readonly position: Position;
  readonly points: number;
  readonly activeTasks: number;
  readonly lastActiveOn: string | null;
  readonly lastActiveAt: string | null;
}

export type VolunteersLoad =
  | { readonly kind: "loading" }
  | { readonly kind: "error" }
  | {
      readonly kind: "ready";
      readonly volunteers: readonly Volunteer[];
      readonly topPoints: number;
      readonly today: string;
      readonly now: string;
    };

export type DivisionFilter = "all" | VolunteerDivision;
export type RoleFilter = "all" | Role;
export type PointsOrder = "descending" | "ascending";

export interface VolunteerFilters {
  readonly search: string;
  readonly division: DivisionFilter;
  readonly role: RoleFilter;
}

export const noFilters: VolunteerFilters = { search: "", division: "all", role: "all" };

export const divisions: readonly VolunteerDivision[] = ["media_design", "administration"];

export const roles: readonly Role[] = [
  "team_lead",
  "secretary",
  "hospitality_head",
  "division_head",
  "member",
];

export const divisionName: Readonly<Record<VolunteerDivision, string>> = {
  media_design: "Media & Design",
  administration: "Administration",
};

export const divisionTone: Readonly<Record<VolunteerDivision, Division>> = {
  media_design: "media",
  administration: "admin",
};

export const roleName: Readonly<Record<Role, string>> = {
  team_lead: "Team lead",
  secretary: "Secretary",
  hospitality_head: "Hospitality head",
  division_head: "Division head",
  member: "Member",
  staff: "Staff",
};

export const roleOf = (position: Position): Role => {
  switch (position) {
    case "ketua_tim":
      return "team_lead";
    case "sekretaris":
      return "secretary";
    case "ketua_hospitality":
      return "hospitality_head";
    case "ketua_media_design":
    case "ketua_administration":
      return "division_head";
    case "member":
      return "member";
    case "staff":
      return "staff";
  }
};

export const positionOf = (role: Role, division: VolunteerDivision): Position => {
  switch (role) {
    case "team_lead":
      return "ketua_tim";
    case "secretary":
      return "sekretaris";
    case "hospitality_head":
      return "ketua_hospitality";
    case "division_head":
      return division === "media_design" ? "ketua_media_design" : "ketua_administration";
    case "member":
      return "member";
    case "staff":
      return "staff";
  }
};

export const isFiltered = (filters: VolunteerFilters): boolean =>
  filters.search.trim() !== "" || filters.division !== "all" || filters.role !== "all";

const matchesSearch = (volunteer: Volunteer, search: string): boolean => {
  const query = search.trim().toLowerCase();
  if (query === "") return true;
  return volunteer.name.toLowerCase().includes(query) || volunteer.email.toLowerCase().includes(query);
};

export const filterVolunteers = (
  volunteers: readonly Volunteer[],
  filters: VolunteerFilters,
): readonly Volunteer[] =>
  volunteers.filter(
    (volunteer) =>
      matchesSearch(volunteer, filters.search) &&
      (filters.division === "all" || volunteer.division === filters.division) &&
      (filters.role === "all" || roleOf(volunteer.position) === filters.role),
  );

export const sortByPoints = (volunteers: readonly Volunteer[], order: PointsOrder): readonly Volunteer[] =>
  [...volunteers].sort((a, b) => {
    const difference = order === "descending" ? b.points - a.points : a.points - b.points;
    return difference === 0 ? a.name.localeCompare(b.name) : difference;
  });

export const divisionCounts = (
  volunteers: readonly Volunteer[],
): Readonly<Record<DivisionFilter, number>> => ({
  all: volunteers.length,
  media_design: volunteers.filter((volunteer) => volunteer.division === "media_design").length,
  administration: volunteers.filter((volunteer) => volunteer.division === "administration").length,
});

export const pointsShare = (points: number, top: number): number => (top === 0 ? 0 : points / top);

const pageSize = 10;

export const pageCount = (total: number): number => Math.max(1, Math.ceil(total / pageSize));

export const pageOf = <T>(items: readonly T[], page: number): readonly T[] =>
  items.slice((page - 1) * pageSize, page * pageSize);

export const pageSummary = (page: number, total: number): string => {
  if (total === 0) return "Showing 0 of 0";
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return `Showing ${String(first)}–${String(last)} of ${String(total)}`;
};

const dayMs = 86_400_000;

const epochDay = (date: string): number => Math.floor(Date.parse(`${date}T00:00:00Z`) / dayMs);

export const lastActiveLabel = (lastActiveAt: string | null, now: string, today: string): string => {
  if (lastActiveAt === null) return "Never";
  const elapsed = Math.max(0, Date.parse(now) - Date.parse(lastActiveAt));
  const minute = 60_000;
  const hour = 60 * minute;
  if (elapsed < hour) return `${String(Math.floor(elapsed / minute))}m ago`;
  if (elapsed < dayMs) return `${String(Math.floor(elapsed / hour))}h ago`;
  const days = Math.max(0, epochDay(today) - epochDay(lastActiveAt.slice(0, 10)));
  if (days === 1) return "Yesterday";
  return `${String(days)} days ago`;
};

export const filterSummary = (filters: VolunteerFilters): string => {
  const parts = [
    filters.search.trim() === "" ? null : `“${filters.search.trim()}”`,
    filters.division === "all" ? null : divisionName[filters.division],
    filters.role === "all" ? null : roleName[filters.role],
  ].filter((part) => part !== null);
  return `${parts.join(" · ")}. Change or clear the filters.`;
};

export interface VolunteerDraft {
  readonly name: string;
  readonly username: string;
  readonly nim: string;
  readonly email: string;
  readonly division: VolunteerDivision;
  readonly position: Position;
}

export type DraftField = "name" | "username" | "nim" | "email";

export type DraftErrors = Partial<Readonly<Record<DraftField, string>>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const nimPattern = /^\d+$/;
const usernamePattern = /^[a-z0-9._]+$/;

export const validateDraft = (draft: VolunteerDraft): DraftErrors => {
  const errors: Partial<Record<DraftField, string>> = {};
  if (draft.name.trim() === "") errors.name = "Enter the volunteer's full name.";
  if (!usernamePattern.test(draft.username.trim()))
    errors.username = "Use lower-case letters, numbers, dots or underscores.";
  if (!nimPattern.test(draft.nim.trim())) errors.nim = "Enter the NIM using digits only.";
  if (!emailPattern.test(draft.email.trim())) errors.email = "Enter a valid email address.";
  return errors;
};

export const emptyDraft: VolunteerDraft = {
  name: "",
  username: "",
  nim: "",
  email: "",
  division: "media_design",
  position: "member",
};

export const draftOf = (volunteer: Volunteer): VolunteerDraft => ({
  name: volunteer.name,
  username: volunteer.username,
  nim: volunteer.nim ?? "",
  email: volunteer.email,
  division: volunteer.division,
  position: volunteer.position,
});

export type ExportFormat = "csv" | "xlsx" | "pdf";

export const exportFormats: readonly ExportFormat[] = ["csv", "xlsx", "pdf"];

export type ActionError =
  | "invalid_name"
  | "invalid_username"
  | "invalid_email"
  | "invalid_division"
  | "invalid_position"
  | "username_taken"
  | "unauthorized"
  | "invalid_input"
  | "not_found"
  | "unavailable";

export type Outcome = { readonly ok: true } | { readonly ok: false; readonly error: ActionError };

export const fieldOfError = (error: ActionError): DraftField | null => {
  switch (error) {
    case "invalid_name":
      return "name";
    case "invalid_username":
    case "username_taken":
      return "username";
    case "invalid_email":
      return "email";
    case "invalid_division":
    case "invalid_position":
    case "unauthorized":
    case "invalid_input":
    case "not_found":
    case "unavailable":
      return null;
  }
};

export const actionMessage = (error: ActionError): string => {
  switch (error) {
    case "invalid_name":
      return "Enter the volunteer's full name.";
    case "invalid_username":
      return "Use lower-case letters, numbers, dots or underscores.";
    case "username_taken":
      return "This username is already taken.";
    case "invalid_email":
      return "Enter a valid email address.";
    case "invalid_division":
    case "invalid_position":
    case "invalid_input":
      return "Check the division and position, then try again.";
    case "unauthorized":
      return "Only admins can change volunteers. Sign in again.";
    case "not_found":
      return "This volunteer no longer exists. Reload the page.";
    case "unavailable":
      return "Couldn't save the change. Your data is safe. Try again.";
  }
};

export const exportHref = (format: ExportFormat, filters: VolunteerFilters): string => {
  const params = new URLSearchParams({ format, division: filters.division, role: filters.role });
  const query = filters.search.trim();
  if (query !== "") params.set("query", query);
  return `/volunteers/export?${params.toString()}`;
};
