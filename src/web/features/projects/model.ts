export type ProjectStatus = "planned" | "in_progress" | "on_hold" | "cancelled" | "finished";

export type ProjectType = "camp" | "event" | "conference" | "other";

export interface ProjectSummary {
  readonly id: string;
  readonly title: string;
  readonly type: ProjectType;
  readonly startsOn: string;
  readonly endsOn: string;
  readonly status: ProjectStatus;
  readonly updatedAt: string;
  readonly contributors: number;
}

export interface ProjectStats {
  readonly total: number;
  readonly planned: number;
  readonly in_progress: number;
  readonly on_hold: number;
  readonly cancelled: number;
  readonly finished: number;
}

export type Loaded<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: "unavailable" | "unauthorized" };

export interface ProjectsQueries {
  readonly now: () => Promise<string>;
  readonly stats: () => Promise<Loaded<ProjectStats>>;
  readonly list: () => Promise<Loaded<readonly ProjectSummary[]>>;
  readonly recentlyOpened: () => Promise<Loaded<readonly ProjectSummary[]>>;
}
