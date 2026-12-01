import type { Route } from "next";
import { Suspense, type ReactNode } from "react";
import { TabBar, type TabItem } from "../../design-system";
import styles from "./AdminTaskBoard.module.css";
import { BoardColumn, ColumnFrame } from "./BoardColumn";
import { columnOrder, type BoardQueries } from "./model";
import { boardQueries } from "./queries";
import { TasksToolbar } from "./TasksToolbar";

interface AdminTaskBoardProps {
  readonly tabs: readonly TabItem[];
  readonly activeTab: string;
  readonly path: Route;
  readonly search: string;
  readonly taskHref: (id: string) => Route;
  readonly create?: ReactNode;
  readonly queries?: BoardQueries;
}

export function AdminTaskBoard({
  tabs,
  activeTab,
  path,
  search,
  taskHref,
  create,
  queries = boardQueries,
}: AdminTaskBoardProps) {
  return (
    <div className={styles["page"]}>
      <h1 className={styles["title"]}>Tasks</h1>
      <TabBar label="Task views" items={tabs} active={activeTab} />
      <TasksToolbar path={path} search={search} create={create} />
      <div className={styles["board"]}>
        {columnOrder.map((status) => (
          <Suspense
            key={`${status}-${search}`}
            fallback={<ColumnFrame status={status} state={{ kind: "loading", layout: "kanban", count: 2 }} />}
          >
            <BoardColumn status={status} queries={queries} search={search} path={path} taskHref={taskHref} />
          </Suspense>
        ))}
      </div>
    </div>
  );
}
