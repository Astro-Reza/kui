"use server";

import { ok } from "@kui/core/shared";
import { adminAction } from "./guard";
import { viewInput } from "./schemas";

export const recordView = adminAction(viewInput, async ({ input, viewer, data }) => {
  await data.recentViews.save({ ...input, userId: viewer.id, viewedAt: data.clock.now() });
  return ok(null);
});
