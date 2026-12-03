import { adminRead } from "../../server/queries/read";
import { toTabEntries } from "./model";

export const loadOpenTabs = () =>
  adminRead(async ({ viewer, data }) => {
    const [tabs, projects, tasks] = await Promise.all([
      data.openTabs.byUser(viewer.id),
      data.projects.all(),
      data.tasks.all(),
    ]);
    return toTabEntries(tabs, projects, tasks);
  });
