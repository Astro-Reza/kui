"use client";

import type { ReactNode } from "react";
import type { Result } from "@kui/core/shared";
import {
  reloadAdministrationTasks,
  reloadGeneralTasks,
  reloadLatestProjects,
  reloadMediaDesignTasks,
  reloadOngoingProjects,
  reloadTopPerformers,
} from "./actions";
import { AdminHome } from "./AdminHome";
import type { LatestProject, OngoingProject, PanelLoad, TopPerformers, UpcomingTask } from "./model";
import { toLatestProjects, toOngoingProjects, toPanelLoad, toTopPerformers, toUpcomingTasks } from "./toView";

export interface AdminHomeInitial {
  readonly now: string;
  readonly topPerformers: PanelLoad<TopPerformers>;
  readonly ongoingProjects: PanelLoad<readonly OngoingProject[]>;
  readonly latestProjects: PanelLoad<readonly LatestProject[]>;
  readonly general: PanelLoad<readonly UpcomingTask[]>;
  readonly mediaDesign: PanelLoad<readonly UpcomingTask[]>;
  readonly administration: PanelLoad<readonly UpcomingTask[]>;
}

const reloadWith =
  <T, V, E>(action: (raw: unknown) => Promise<Result<T, E>>, view: (value: T) => V) =>
  async (): Promise<PanelLoad<V>> =>
    toPanelLoad(await action({}), view);

export function AdminHomeLive({
  initial,
  createProject,
  createTask,
}: {
  readonly initial: AdminHomeInitial;
  readonly createProject?: ReactNode;
  readonly createTask?: ReactNode;
}) {
  return (
    <AdminHome
      createProject={createProject}
      createTask={createTask}
      sources={{
        now: initial.now,
        topPerformers: {
          initial: initial.topPerformers,
          reload: reloadWith(reloadTopPerformers, toTopPerformers),
        },
        ongoingProjects: {
          initial: initial.ongoingProjects,
          reload: reloadWith(reloadOngoingProjects, toOngoingProjects),
        },
        latestProjects: {
          initial: initial.latestProjects,
          reload: reloadWith(reloadLatestProjects, toLatestProjects),
        },
        upcomingTasks: {
          general: { initial: initial.general, reload: reloadWith(reloadGeneralTasks, toUpcomingTasks) },
          media_design: {
            initial: initial.mediaDesign,
            reload: reloadWith(reloadMediaDesignTasks, toUpcomingTasks),
          },
          administration: {
            initial: initial.administration,
            reload: reloadWith(reloadAdministrationTasks, toUpcomingTasks),
          },
        },
      }}
    />
  );
}
