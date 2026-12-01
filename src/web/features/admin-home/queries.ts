import { adminRead } from "../../server/queries/read";

export {
  loadLatestProjects,
  loadOngoingProjects,
  loadTopPerformers,
  loadUpcomingTasks,
} from "../../server/queries/home";

export const loadNow = () => adminRead(({ data }) => data.clock.now());

export const loadShell = () =>
  adminRead(({ viewer, today }) => ({
    name: viewer.name,
    username: viewer.username,
    division: viewer.division,
    today,
  }));
