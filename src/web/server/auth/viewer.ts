import { cookies } from "next/headers";
import { env } from "node:process";
import type { User } from "@kui/core/people";
import { userId } from "@kui/core/shared";
import { fixtureAdminId } from "../adapters/mock/fixtures";
import type { Backend } from "../data/backend";
import { dataSource } from "../data/select";

const cookieViewer = async (): Promise<string | undefined> => {
  try {
    return (await cookies()).get("kui_mock_viewer")?.value;
  } catch {
    return undefined;
  }
};

export const currentViewer = async (data: Backend): Promise<User | null> => {
  if (dataSource() !== "mock") return null;
  const fromCookie = await cookieViewer();
  const fromEnv = env["KUI_MOCK_VIEWER"];
  const raw = fromCookie ?? fromEnv;
  const viewer = await data.users.byId(raw === undefined || raw === "" ? fixtureAdminId : userId(raw));
  return viewer?.archivedAt === null ? viewer : null;
};
