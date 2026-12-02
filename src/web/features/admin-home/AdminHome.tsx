"use client";

import type { ReactNode } from "react";
import {
  divisionLabel,
  LeaderboardRow,
  ProjectCard,
  ProjectProgressItem,
  ScrollFade,
  TaskCard,
  type Division,
} from "../../design-system";
import styles from "./AdminHome.module.css";
import { HomeSection } from "./HomeSection";
import {
  assigneeLabel,
  contributorsLabel,
  dateRange,
  editedAgo,
  longDate,
  projectTypeLabel,
  shortDate,
  type AdminHomeSources,
  type PanelSource,
  type TaskCategory,
  type UpcomingTask,
  type VolunteerDivision,
} from "./model";
import { usePanel } from "./usePanel";

interface AdminHomeProps {
  readonly sources: AdminHomeSources;
  readonly createProject?: ReactNode;
  readonly createTask?: ReactNode;
}

const divisionTag: Readonly<Record<VolunteerDivision, Division>> = {
  media_design: "media",
  administration: "admin",
};

const optional = (action: ReactNode) => (action === undefined ? {} : { action });

function TopPerformersSection({ source }: { readonly source: AdminHomeSources["topPerformers"] }) {
  const [state, reload] = usePanel(source);
  return (
    <HomeSection
      title="Top performing volunteer"
      titleIcon="trophy"
      state={state}
      isEmpty={(data) => data.overall === null}
      empty={{
        title: "No confirmed points yet",
        body: "The top volunteer appears once an admin confirms points for a finished task.",
        icon: "trophy",
      }}
      errorTitle="Couldn't load the top volunteer"
      loading="list"
      onTryAgain={reload}
    >
      {(data) => (
        <div className={styles["leaderboard"]}>
          {data.overall !== null && (
            <LeaderboardRow name={data.overall.name} points={String(data.overall.points)} />
          )}
          {data.divisions.map(({ division, performer }) =>
            performer === null ? null : (
              <LeaderboardRow
                key={division}
                category={divisionLabel[divisionTag[division]]}
                name={performer.name}
                points={String(performer.points)}
              />
            ),
          )}
        </div>
      )}
    </HomeSection>
  );
}

function OngoingProjectsSection({
  source,
  createProject,
}: {
  readonly source: AdminHomeSources["ongoingProjects"];
  readonly createProject?: ReactNode;
}) {
  const [state, reload] = usePanel(source);
  return (
    <HomeSection
      title="On-going projects"
      state={state}
      isEmpty={(data) => data.length === 0}
      empty={{
        title: "No ongoing projects",
        body: "Projects in progress show here with their progress.",
        icon: "projects",
        ...optional(createProject),
      }}
      errorTitle="Couldn't load ongoing projects"
      loading="list"
      onTryAgain={reload}
    >
      {(data) => (
        <ul className={styles["progress-list"]}>
          {data.map((project) => (
            <li key={project.id}>
              <ProjectProgressItem
                name={project.title}
                progress={project.progress}
                start={shortDate(project.startsOn)}
                end={shortDate(project.endsOn)}
              />
            </li>
          ))}
        </ul>
      )}
    </HomeSection>
  );
}

function LatestProjectsSection({
  source,
  now,
  createProject,
}: {
  readonly source: AdminHomeSources["latestProjects"];
  readonly now: string;
  readonly createProject?: ReactNode;
}) {
  const [state, reload] = usePanel(source);
  return (
    <HomeSection
      title="Projects"
      state={state}
      isEmpty={(data) => data.length === 0}
      empty={{
        title: "No projects yet",
        body: "New projects show here, latest first.",
        icon: "projects",
        ...optional(createProject),
      }}
      errorTitle="Couldn't load projects"
      loading="list"
      onTryAgain={reload}
      className={styles["projects"]}
    >
      {(data) => (
        <ScrollFade label="Projects list">
          <ul className={styles["card-list"]}>
            {data.map((project) => (
              <li key={project.id}>
                <ProjectCard
                  title={project.title}
                  href={project.href}
                  edited={editedAgo(project.updatedAt, now)}
                  dates={dateRange(project.startsOn, project.endsOn)}
                  type={projectTypeLabel(project.type)}
                  contributors={contributorsLabel(project.contributors)}
                />
              </li>
            ))}
          </ul>
        </ScrollFade>
      )}
    </HomeSection>
  );
}

const taskPanels: readonly {
  readonly category: TaskCategory;
  readonly title: string;
  readonly label: string;
}[] = [
  { category: "general", title: "Upcoming tasks", label: "General" },
  { category: "media_design", title: "Media & Design tasks", label: "Media & Design" },
  { category: "administration", title: "Administration tasks", label: "Administration" },
];

function TaskSection({
  source,
  title,
  label,
  createTask,
}: {
  readonly source: PanelSource<readonly UpcomingTask[]>;
  readonly title: string;
  readonly label: string;
  readonly createTask?: ReactNode;
}) {
  const [state, reload] = usePanel(source);
  return (
    <HomeSection
      title={title}
      state={state}
      isEmpty={(data) => data.length === 0}
      empty={{
        title: `No upcoming ${label} tasks`,
        body: "Tasks in Backlog or Preparation with a due date show here, soonest first.",
        icon: "task",
        ...optional(createTask),
      }}
      errorTitle={`Couldn't load upcoming ${label} tasks`}
      loading="list"
      onTryAgain={reload}
    >
      {(data) => (
        <ul className={styles["card-list"]}>
          {data.map((task) => (
            <li key={task.id}>
              <TaskCard
                title={task.title}
                href={task.href}
                date={longDate(task.dueOn)}
                meta={assigneeLabel(task.assignees)}
              />
            </li>
          ))}
        </ul>
      )}
    </HomeSection>
  );
}

export function AdminHome({ sources, createProject, createTask }: AdminHomeProps) {
  return (
    <div className={styles["home"]}>
      <h1 className={styles["page-title"]}>Homepage</h1>
      <div className={styles["left"]}>
        <TopPerformersSection source={sources.topPerformers} />
        <OngoingProjectsSection source={sources.ongoingProjects} createProject={createProject} />
      </div>
      <div className={styles["right"]}>
        <LatestProjectsSection
          source={sources.latestProjects}
          now={sources.now}
          createProject={createProject}
        />
        <div className={styles["tasks"]}>
          {taskPanels.map((panel) => (
            <TaskSection
              key={panel.category}
              source={sources.upcomingTasks[panel.category]}
              title={panel.title}
              label={panel.label}
              createTask={createTask}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
