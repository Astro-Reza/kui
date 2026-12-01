import { err, ok, type Result, type UserId } from "../shared";
import { divisions, positions, type Division, type Position, type User, type Volunteer } from "./user";

export interface VolunteerInput {
  readonly username: string;
  readonly name: string;
  readonly email: string;
  readonly nim: string | null;
  readonly division: Division;
  readonly position: Position;
}

export type VolunteerInputError =
  | "invalid_name"
  | "invalid_username"
  | "invalid_email"
  | "invalid_division"
  | "invalid_position"
  | "username_taken";

const usernamePattern = /^[a-z0-9._-]{3,32}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalize = (username: string): string => username.trim().toLowerCase();

export const normalizeUsername = normalize;

const check = (
  input: VolunteerInput,
  existing: readonly User[],
  self: UserId | null,
): VolunteerInputError | null => {
  if (input.name.trim() === "") return "invalid_name";
  if (!usernamePattern.test(normalize(input.username))) return "invalid_username";
  if (!emailPattern.test(input.email.trim())) return "invalid_email";
  if (!divisions.includes(input.division)) return "invalid_division";
  if (!positions.includes(input.position)) return "invalid_position";
  const taken = existing.some((user) => user.id !== self && user.username === normalize(input.username));
  return taken ? "username_taken" : null;
};

const build = (id: UserId, input: VolunteerInput, archivedAt: Volunteer["archivedAt"]): Volunteer => ({
  id,
  role: "volunteer",
  username: normalize(input.username),
  name: input.name.trim(),
  email: input.email.trim(),
  nim: input.nim,
  division: input.division,
  position: input.position,
  archivedAt,
});

export const createVolunteer = (
  id: UserId,
  input: VolunteerInput,
  existing: readonly User[],
): Result<Volunteer, VolunteerInputError> => {
  const problem = check(input, existing, null);
  return problem === null ? ok(build(id, input, null)) : err(problem);
};

export const editVolunteer = (
  volunteer: Volunteer,
  input: VolunteerInput,
  existing: readonly User[],
): Result<Volunteer, VolunteerInputError> => {
  const problem = check(input, existing, volunteer.id);
  return problem === null ? ok(build(volunteer.id, input, volunteer.archivedAt)) : err(problem);
};
