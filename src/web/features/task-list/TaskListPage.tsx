import type { Route } from "next";
import Form from "next/form";
import { Suspense } from "react";
import type { TaskCategory } from "@kui/core/tasks";
import { Button, SearchField, TabBar, type TabItem } from "../../design-system";
import { CreateTask } from "./CreateTask";
import type { TaskListQueries } from "./model";
import { ListPanel, RecentPanel, sectionTitles, StatsPanel } from "./panels";
import { taskListQueries } from "./queries";
import styles from "./TaskList.module.css";
import { TaskSection } from "./TaskSection";

interface TaskListPageProps {
  readonly tabs: readonly TabItem[];
  readonly activeTab: string;
  readonly category: TaskCategory;
  readonly path: Route;
  readonly search: string;
  readonly taskHref: (id: string) => Route;
  readonly queries?: TaskListQueries;
}

const createFallback = (
  <Button icon="plus" iconPosition="end" disabled>
    Create
  </Button>
);

export function TaskListPage({
  tabs,
  activeTab,
  category,
  path,
  search,
  taskHref,
  queries = taskListQueries,
}: TaskListPageProps) {
  return (
    <div className={styles["page"]}>
      <h1 className={styles["title"]}>Tasks</h1>
      <TabBar label="Task views" items={tabs} active={activeTab} />
      <div className={styles["toolbar"]}>
        <Form action={path} role="search" className={styles["search"]}>
          <SearchField
            key={search}
            variant="toolbar"
            label="Search tasks"
            placeholder="Search Task"
            name="q"
            defaultValue={search}
          />
        </Form>
        <Button variant="secondary" icon="sort" disabled>
          Sort
        </Button>
        <Button variant="secondary" icon="view" disabled>
          View
        </Button>
        <Suspense fallback={createFallback}>
          <CreateTask category={category} placement="toolbar" queries={queries} />
        </Suspense>
      </div>
      <Suspense
        fallback={
          <TaskSection title={sectionTitles.stats} state={{ kind: "loading", layout: "cards", count: 5 }} />
        }
      >
        <StatsPanel queries={queries} category={category} />
      </Suspense>
      <Suspense
        fallback={
          <TaskSection title={sectionTitles.recent} state={{ kind: "loading", layout: "list", count: 2 }} />
        }
      >
        <RecentPanel queries={queries} category={category} taskHref={taskHref} />
      </Suspense>
      <Suspense
        key={search}
        fallback={<TaskSection title={sectionTitles.list} state={{ kind: "loading", layout: "list" }} />}
      >
        <ListPanel
          queries={queries}
          category={category}
          taskHref={taskHref}
          search={search}
          path={path}
          createAction={<CreateTask category={category} placement="empty" queries={queries} />}
        />
      </Suspense>
    </div>
  );
}
