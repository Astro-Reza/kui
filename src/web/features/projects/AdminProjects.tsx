import type { Route } from "next";
import { Suspense, type ReactNode } from "react";
import styles from "./AdminProjects.module.css";
import type { ProjectsQueries } from "./model";
import { ListPanel, RecentPanel, sectionTitles, StatsPanel } from "./panels";
import { ProjectsToolbar } from "./ProjectsToolbar";
import { ProjectsSection } from "./ProjectsSection";
import { projectsQueries } from "./queries";

type CreatePlacement = "toolbar" | "empty";

interface AdminProjectsProps {
  readonly search: string;
  readonly projectHref: (id: string) => Route;
  readonly renderCreate?: ((placement: CreatePlacement) => ReactNode) | undefined;
  readonly queries?: ProjectsQueries;
}

export function AdminProjects({
  search,
  projectHref,
  renderCreate,
  queries = projectsQueries,
}: AdminProjectsProps) {
  return (
    <div className={styles["page"]}>
      <h1 className={styles["title"]}>Projects</h1>
      <ProjectsToolbar search={search} create={renderCreate?.("toolbar")} />
      <Suspense
        fallback={
          <ProjectsSection title={sectionTitles.stats} state={{ kind: "loading", layout: "cards" }} />
        }
      >
        <StatsPanel queries={queries} />
      </Suspense>
      <Suspense
        fallback={
          <ProjectsSection
            title={sectionTitles.recent}
            state={{ kind: "loading", layout: "list", count: 2 }}
          />
        }
      >
        <RecentPanel queries={queries} projectHref={projectHref} />
      </Suspense>
      <Suspense
        key={search}
        fallback={<ProjectsSection title={sectionTitles.list} state={{ kind: "loading", layout: "list" }} />}
      >
        <ListPanel
          queries={queries}
          projectHref={projectHref}
          search={search}
          createAction={renderCreate?.("empty")}
        />
      </Suspense>
    </div>
  );
}
