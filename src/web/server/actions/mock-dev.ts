"use server";

import { cookies } from "next/headers";
import { err, ok, userId } from "@kui/core/shared";
import { z } from "zod";
import { fixtureAdminId } from "../adapters/mock/fixtures";
import { adminAction } from "./guard";
import { dataSource, resetMockBackend } from "../data/select";

const mockOnly = (): boolean => dataSource() === "mock" && process.env.NODE_ENV !== "production";

const viewerInput = z.object({ id: z.string().min(1).transform(userId) });

export const setMockViewer = adminAction(viewerInput, async ({ input, data }) => {
  if (!mockOnly()) return err("unavailable");
  const user = await data.users.byId(input.id);
  if (user?.archivedAt !== null) return err("invalid_input");
  const store = await cookies();
  store.set("kui_mock_viewer", input.id, { httpOnly: true, sameSite: "lax", path: "/" });
  return ok(null);
});

export const resetMockData = adminAction(z.object({}), async () => {
  if (!mockOnly()) return err("unavailable");
  resetMockBackend();
  const store = await cookies();
  if (store.get("kui_mock_viewer") === undefined) {
    store.set("kui_mock_viewer", fixtureAdminId, { httpOnly: true, sameSite: "lax", path: "/" });
  }
  return ok(null);
});
