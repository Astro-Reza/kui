export type Period = "4w" | "quarter" | "year";

export type Division = "media_design" | "administration";

export type ExportFormat = "csv" | "xlsx" | "pdf";

export type PanelLoad<T> =
  | { readonly status: "loading" }
  | { readonly status: "error" }
  | { readonly status: "ready"; readonly data: T };

export interface PeriodRange {
  readonly period: Period;
  readonly startsOn: string;
  readonly endsOn: string;
}

export interface Comparison {
  readonly current: number;
  readonly previous: number;
}

export interface Kpis {
  readonly activeVolunteers: Comparison;
  readonly tasksCompleted: Comparison;
  readonly averageWeeklyPoints: Comparison;
  readonly completedOnTime: { readonly current: number | null; readonly previous: number | null };
}

export interface WeekPoints {
  readonly weekOf: string;
  readonly current: number;
  readonly previous: number;
}

export interface PointsTrend {
  readonly average: Comparison;
  readonly weeks: readonly WeekPoints[];
}

export interface RankedVolunteer {
  readonly id: string;
  readonly rank: number;
  readonly name: string;
  readonly division: Division;
  readonly points: number;
}

export interface DivisionCount {
  readonly division: Division;
  readonly volunteers: number;
}

export interface TaskStatusCounts {
  readonly finished: number;
  readonly inProgress: number;
  readonly backlog: number;
  readonly preparation: number;
  readonly onHold: number;
  readonly cancelled: number;
}

export interface ActiveProject {
  readonly id: string;
  readonly title: string;
  readonly contributors: number;
  readonly progress: number;
  readonly endsOn: string;
}

export interface DivisionTopPerformer {
  readonly division: Division;
  readonly name: string;
  readonly position: string;
  readonly points: number;
  readonly tasksDone: number;
  readonly activeTasks: number;
  readonly averageWeeklyPoints: number;
}

export interface AnalyticsData {
  readonly kpis: PanelLoad<Kpis>;
  readonly pointsTrend: PanelLoad<PointsTrend>;
  readonly topVolunteers: PanelLoad<readonly RankedVolunteer[]>;
  readonly divisions: PanelLoad<readonly DivisionCount[]>;
  readonly taskStatus: PanelLoad<TaskStatusCounts>;
  readonly activeProjects: PanelLoad<readonly ActiveProject[]>;
  readonly topPerformers: PanelLoad<readonly DivisionTopPerformer[]>;
}

export type SourceResult<T> = { readonly ok: true; readonly value: T } | { readonly ok: false };

export interface AnalyticsSource {
  readonly range: (period: Period) => PeriodRange;
  readonly kpis: (period: Period) => Promise<SourceResult<Kpis>>;
  readonly pointsTrend: (period: Period) => Promise<SourceResult<PointsTrend>>;
  readonly topVolunteers: (period: Period) => Promise<SourceResult<readonly RankedVolunteer[]>>;
  readonly divisions: (period: Period) => Promise<SourceResult<readonly DivisionCount[]>>;
  readonly taskStatus: (period: Period) => Promise<SourceResult<TaskStatusCounts>>;
  readonly activeProjects: (period: Period) => Promise<SourceResult<readonly ActiveProject[]>>;
  readonly topPerformers: (period: Period) => Promise<SourceResult<readonly DivisionTopPerformer[]>>;
}
