import { env } from "node:process";
import type { User } from "@kui/core/people";
import { userId } from "@kui/core/shared";
import { fixtureAdminId } from "../adapters/mock/fixtures";
import type { Backend } from "../data/backend";
import { dataSource } from "../data/select";

export const currentViewer = async (data: Backend): Promise<User | null> => {
  if (dataSource() !== "mock") return null;
  const id = env["KUI_MOCK_VIEWER"];
  const viewer = await data.users.byId(id === undefined || id === "" ? fixtureAdminId : userId(id));
  return viewer?.archivedAt === null ? viewer : null;
};
