import type { Route } from "next";
import Form from "next/form";
import type { ReactNode } from "react";
import type { TaskCategory } from "@kui/core/tasks";
import { Button, StatCard, type PanelState } from "../../design-system";
import { CardList } from "./CardList";
import { categoryLabel, matchesSearch, statCards, type TaskListQueries } from "./model";
import styles from "./TaskList.module.css";
import { TaskSection } from "./TaskSection";
import { TryAgain } from "./TryAgain";

export const sectionTitles = {
  stats: "Task stats",
  recent: "Recently opened",
  list: "Task",
} as const;

const failed = (title: string): PanelState => ({
  kind: "error",
  title,
  body: "Something went wrong while loading. Your data is safe. Try again.",
  action: <TryAgain />,
});

interface PanelProps {
  readonly queries: TaskListQueries;
  readonly category: TaskCategory;
}

export async function StatsPanel({ queries, category }: PanelProps) {
  const result = await queries.stats(category);
  if (!result.ok)
    return <TaskSection title={sectionTitles.stats} state={failed("Couldn't load task stats")} />;
  return (
    <section aria-label={sectionTitles.stats} data-state="content" className={styles["stats"]}>
      {statCards(result.value).map((card) => (
        <StatCard key={card.label} label={card.label} value={String(card.value)} />
      ))}
    </section>
  );
}

interface LinkedProps extends PanelProps {
  readonly taskHref: (id: string) => Route;
}

export async function RecentPanel({ queries, category, taskHref }: LinkedProps) {
  const result = await queries.recent(category);
  if (!result.ok) {
    return <TaskSection title={sectionTitles.recent} state={failed("Couldn't load recently opened")} />;
  }
  if (result.value.length === 0) {
    return (
      <TaskSection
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
    <TaskSection title={sectionTitles.recent} state={{ kind: "content" }}>
      <CardList cards={result.value} taskHref={taskHref} />
    </TaskSection>
  );
}

interface ListPanelProps extends LinkedProps {
  readonly search: string;
  readonly path: Route;
  readonly createAction?: ReactNode;
}

export async function ListPanel({ queries, category, taskHref, search, path, createAction }: ListPanelProps) {
  const result = await queries.list(category);
  if (!result.ok) return <TaskSection title={sectionTitles.list} state={failed("Couldn't load tasks")} />;
  if (result.value.length === 0) {
    const label = categoryLabel[category];
    return (
      <TaskSection
        title={sectionTitles.list}
        state={{
          kind: "empty",
          title: `No ${label} tasks yet`,
          body: `Create a task and pick the ${label} category.`,
          icon: "task",
          action: createAction,
        }}
      />
    );
  }
  const matches = result.value.filter((card) => matchesSearch(card.title, search));
  if (matches.length === 0) {
    return (
      <TaskSection
        title={sectionTitles.list}
        state={{
          kind: "no-results",
          title: `No tasks match “${search}”`,
          body: "Try another title or clear the search.",
          action: (
            <Form action={path}>
              <Button type="submit" variant="secondary" size="compact">
                Clear search
              </Button>
            </Form>
          ),
        }}
      />
    );
  }
  return (
    <TaskSection title={sectionTitles.list} state={{ kind: "content" }}>
      <CardList cards={matches} taskHref={taskHref} />
    </TaskSection>
  );
}
