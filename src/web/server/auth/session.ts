import { normalizeUsername, type User } from "@kui/core/people";
import { headers } from "next/headers";
import type { Backend } from "../data/backend";
import { ensureAuthSeeded } from "./instance";

const userForUsername = async (data: Backend, rawUsername: string): Promise<User | null> => {
  const username = normalizeUsername(rawUsername);
  const users = await data.users.all();
  return users.find((user) => user.username === username) ?? null;
};

export const sessionUser = async (data: Backend): Promise<User | null> => {
  const auth = await ensureAuthSeeded();
  const raw = await headers();
  const session = await auth.api.getSession({ headers: raw });
  const name = (session?.user as { username?: string | null }).username;
  if (name === undefined || name === null || name === "") return null;
  const user = await userForUsername(data, name);
  return user?.archivedAt === null ? user : null;
};
