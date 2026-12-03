import { env } from "node:process";
import type { User } from "@kui/core/people";
import { userId } from "@kui/core/shared";
import { fixtureAdminId } from "../adapters/mock/fixtures";
import type { Backend } from "../data/backend";
import { dataSource } from "../data/select";
import { sessionUser } from "./session";

type TestViewer = User | null | "unset";

const testViewer = async (data: Backend): Promise<TestViewer> => {
  if (env["VITEST"] !== "true") return "unset";
  const fromEnv = env["KUI_MOCK_VIEWER"];
  if (fromEnv === undefined || fromEnv === "") return "unset";
  const viewer = await data.users.byId(userId(fromEnv));
  return viewer?.archivedAt === null ? viewer : null;
};

const legacyMockCookie = async (data: Backend): Promise<User | null> => {
  if (env["VITEST"] === "true") return null;
  if (dataSource() !== "mock" || env["KUI_MOCK_VIEWER"] === undefined) return null;
  const viewer = await data.users.byId(userId(env["KUI_MOCK_VIEWER"]));
  return viewer?.archivedAt === null ? viewer : null;
};

const defaultTestAdmin = async (data: Backend): Promise<User | null> => {
  if (env["VITEST"] !== "true") return null;
  if (env["KUI_MOCK_VIEWER"] !== undefined) return null;
  const viewer = await data.users.byId(fixtureAdminId);
  return viewer?.archivedAt === null ? viewer : null;
};

export const currentViewer = async (data: Backend): Promise<User | null> => {
  const fromTest = await testViewer(data);
  if (fromTest !== "unset") return fromTest;
  const fromDefaultTest = await defaultTestAdmin(data);
  if (fromDefaultTest !== null) return fromDefaultTest;
  const fromLegacy = await legacyMockCookie(data);
  if (fromLegacy !== null) return fromLegacy;
  return sessionUser(data);
};
