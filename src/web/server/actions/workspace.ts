"use server";

import { ok } from "@kui/core/shared";
import { adminAction } from "./guard";
import { viewInput } from "./schemas";

export const recordView = adminAction(viewInput, async ({ input, viewer, data }) => {
  const openedAt = data.clock.now();
  await data.recentViews.save({ ...input, userId: viewer.id, viewedAt: openedAt });
  await data.openTabs.save({ ...input, userId: viewer.id, openedAt, position: 0 });
  return ok(null);
});

export const closeWorkspaceTab = adminAction(viewInput, async ({ input, viewer, data }) => {
  await data.openTabs.remove(viewer.id, input);
  return ok(null);
});
