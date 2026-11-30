import type { AnalyticsData, AnalyticsSource, PanelLoad, Period, PeriodRange, SourceResult } from "./model";

const settle = async <T>(request: Promise<SourceResult<T>>): Promise<PanelLoad<T>> => {
  const [outcome] = await Promise.allSettled([request]);
  if (outcome.status === "fulfilled" && outcome.value.ok) {
    return { status: "ready", data: outcome.value.value };
  }
  return { status: "error" };
};

export interface AnalyticsSnapshot {
  readonly range: PeriodRange;
  readonly data: AnalyticsData;
}

export const loadAnalytics = async (source: AnalyticsSource, period: Period): Promise<AnalyticsSnapshot> => {
  const [kpis, pointsTrend, topVolunteers, divisions, taskStatus, activeProjects, topPerformers] =
    await Promise.all([
      settle(source.kpis(period)),
      settle(source.pointsTrend(period)),
      settle(source.topVolunteers(period)),
      settle(source.divisions(period)),
      settle(source.taskStatus(period)),
      settle(source.activeProjects(period)),
      settle(source.topPerformers(period)),
    ]);
  return {
    range: source.range(period),
    data: { kpis, pointsTrend, topVolunteers, divisions, taskStatus, activeProjects, topPerformers },
  };
};

export const loadingData: AnalyticsData = {
  kpis: { status: "loading" },
  pointsTrend: { status: "loading" },
  topVolunteers: { status: "loading" },
  divisions: { status: "loading" },
  taskStatus: { status: "loading" },
  activeProjects: { status: "loading" },
  topPerformers: { status: "loading" },
};
