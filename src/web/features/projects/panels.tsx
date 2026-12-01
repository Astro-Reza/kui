import type { Route } from "next";
import Form from "next/form";
import type { ReactNode } from "react";
import { Button, StatCard } from "../../design-system";
import styles from "./AdminProjects.module.css";
import type { ProjectsQueries } from "./model";
import { ProjectList } from "./ProjectList";
import { ProjectsSection } from "./ProjectsSection";
import { TryAgain } from "./TryAgain";
import { matchSearch, statCards } from "./view";

export const projectsPath = "/projects";

const errorBody = "Something went wrong while loading. Your data is safe. Try again.";

export const sectionTitles = {
  stats: "Project stats",
  recent: "Recently opened",
  list: "Projects",
} as const;

interface QueriesProps {
  readonly queries: ProjectsQueries;
}

export async function StatsPanel({ queries }: QueriesProps) {
  const result = await queries.stats();
  if (!result.ok) {
    return (
      <ProjectsSection
        title={sectionTitles.stats}
        state={{ kind: "error", title: "Couldn't load project stats", body: errorBody, action: <TryAgain /> }}
      />
    );
  }
  if (result.value.total === 0) {
    return (
      <ProjectsSection
        title={sectionTitles.stats}
        state={{
          kind: "empty",
          title: "No projects yet",
          body: "Counts appear once the first project is created.",
          icon: "projects",
        }}
      />
    );
  }
  return (
    <section aria-label={sectionTitles.stats} data-state="content" className={styles["stats"]}>
      {statCards(result.value).map((card) => (
        <StatCard key={card.label} label={card.label} value={String(card.value)} />
      ))}
    </section>
  );
}

interface LinkedProps extends QueriesProps {
  readonly projectHref: (id: string) => Route;
}

export async function RecentPanel({ queries, projectHref }: LinkedProps) {
  const result = await queries.recentlyOpened();
  if (!result.ok) {
    return (
      <ProjectsSection
        title={sectionTitles.recent}
        state={{
          kind: "error",
          title: "Couldn't load recently opened",
          body: errorBody,
          action: <TryAgain />,
        }}
      />
    );
  }
  if (result.value.length === 0) {
    return (
      <ProjectsSection
        title={sectionTitles.recent}
        state={{
          kind: "empty",
          title: "Nothing opened yet",
          body: "Projects and tasks you open show here.",
          icon: "reports",
        }}
      />
    );
  }
  return (
    <ProjectsSection title={sectionTitles.recent} state={{ kind: "content" }}>
      <ProjectList projects={result.value} now={await queries.now()} projectHref={projectHref} />
    </ProjectsSection>
  );
}

interface ListPanelProps extends LinkedProps {
  readonly search: string;
  readonly createAction?: ReactNode;
}

const clearSearch = (
  <Form action={projectsPath}>
    <Button type="submit" variant="secondary" size="compact">
      Clear search
    </Button>
  </Form>
);

export async function ListPanel({ queries, projectHref, search, createAction }: ListPanelProps) {
  const result = await queries.list();
  if (!result.ok) {
    return (
      <ProjectsSection
        title={sectionTitles.list}
        state={{ kind: "error", title: "Couldn't load projects", body: errorBody, action: <TryAgain /> }}
      />
    );
  }
  if (result.value.length === 0) {
    return (
      <ProjectsSection
        title={sectionTitles.list}
        state={{
          kind: "empty",
          title: "No projects yet",
          body: "Create a project to start adding tasks.",
          icon: "projects",
          action: createAction,
        }}
      />
    );
  }
  const matches = matchSearch(result.value, search);
  if (matches.length === 0) {
    return (
      <ProjectsSection
        title={sectionTitles.list}
        state={{
          kind: "no-results",
          title: `No projects match “${search}”`,
          body: "Try another name or clear the search.",
          action: clearSearch,
        }}
      />
    );
  }
  return (
    <ProjectsSection title={sectionTitles.list} state={{ kind: "content" }} grow>
      <ProjectList projects={matches} now={await queries.now()} projectHref={projectHref} />
    </ProjectsSection>
  );
}
