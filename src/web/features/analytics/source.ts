import {
  loadActiveProjects,
  loadAnalyticsKpis,
  loadDivisionShares,
  loadTasksByStatus,
  loadTopVolunteers,
  loadWeeklyPoints,
} from "../../server/queries/analytics";
import { divisionCounts, mapped, performers, ranked, statusCounts } from "./mapping";
import type { AnalyticsSource } from "./model";

export const serverSource: AnalyticsSource = {
  kpis: async (period) =>
    mapped(await loadAnalyticsKpis(period), (kpis) => ({
      dates: { startsOn: kpis.period.start, endsOn: kpis.period.end },
      activeVolunteers: kpis.activeVolunteers,
      tasksCompleted: kpis.tasksCompleted,
      averageWeeklyPoints: kpis.averagePointsPerWeek,
      completedOnTime: kpis.completedOnTime,
    })),
  pointsTrend: async (period) =>
    mapped(await loadWeeklyPoints(period), (weekly) => ({
      average: { current: weekly.current, previous: weekly.previous },
      weeks: weekly.weeks,
    })),
  topVolunteers: async (period) => mapped(await loadTopVolunteers(period), ranked),
  divisions: async (period) => mapped(await loadDivisionShares(period), divisionCounts),
  taskStatus: async () => mapped(await loadTasksByStatus(), statusCounts),
  activeProjects: async () =>
    mapped(await loadActiveProjects(), (projects) =>
      projects.map((project) => ({
        id: project.id,
        title: project.title,
        contributors: project.contributors,
        progress: project.progress,
        endsOn: project.endsOn,
      })),
    ),
  topPerformers: async (period) => mapped(await loadTopVolunteers(period), performers),
};
