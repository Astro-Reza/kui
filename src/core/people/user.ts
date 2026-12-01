import type { Instant, UserId } from "../shared";

export const divisions = ["media_design", "administration"] as const;
export type Division = (typeof divisions)[number];

export const positions = [
  "ketua_tim",
  "sekretaris",
  "ketua_hospitality",
  "ketua_media_design",
  "ketua_administration",
  "member",
  "staff",
] as const;
export type Position = (typeof positions)[number];

interface UserBase {
  readonly id: UserId;
  readonly username: string;
  readonly name: string;
  readonly email: string;
  readonly nim: string | null;
  readonly position: Position;
  readonly archivedAt: Instant | null;
}

export type Volunteer = UserBase & { readonly role: "volunteer"; readonly division: Division };
export type Admin = UserBase & { readonly role: "admin"; readonly division: Division | null };
export type User = Volunteer | Admin;
export type Role = User["role"];

export const isVolunteer = (user: User): user is Volunteer => user.role === "volunteer";

export const isActive = (user: User): boolean => user.archivedAt === null;

export const activeVolunteers = (users: readonly User[]): Volunteer[] =>
  users.filter(isVolunteer).filter(isActive);

export const canSignIn = (user: User): boolean => isActive(user);

export const archive = (user: User, at: Instant): User =>
  user.archivedAt === null ? { ...user, archivedAt: at } : user;
