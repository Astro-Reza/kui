import type { ReactNode } from "react";
import { AdminHomeLive } from "./AdminHomeLive";
import {
  loadLatestProjects,
  loadNow,
  loadOngoingProjects,
  loadTopPerformers,
  loadUpcomingTasks,
} from "./queries";
import { toLatestProjects, toOngoingProjects, toPanelLoad, toTopPerformers, toUpcomingTasks } from "./toView";

interface AdminHomePageProps {
  readonly createProject?: ReactNode;
  readonly createTask?: ReactNode;
}

export async function AdminHomePage({ createProject, createTask }: AdminHomePageProps) {
  const [now, top, ongoing, latest, general, mediaDesign, administration] = await Promise.all([
    loadNow(),
    loadTopPerformers(),
    loadOngoingProjects(),
    loadLatestProjects(),
    loadUpcomingTasks("general"),
    loadUpcomingTasks("media_design"),
    loadUpcomingTasks("administration"),
  ]);
  return (
    <AdminHomeLive
      createProject={createProject}
      createTask={createTask}
      initial={{
        now: now.ok ? now.value : "",
        latestProjects: now.ok ? toPanelLoad(latest, toLatestProjects) : { status: "error" },
        topPerformers: toPanelLoad(top, toTopPerformers),
        ongoingProjects: toPanelLoad(ongoing, toOngoingProjects),
        general: toPanelLoad(general, toUpcomingTasks),
        mediaDesign: toPanelLoad(mediaDesign, toUpcomingTasks),
        administration: toPanelLoad(administration, toUpcomingTasks),
      }}
    />
  );
}
