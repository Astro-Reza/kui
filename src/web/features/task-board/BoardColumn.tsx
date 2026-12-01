import type { Route } from "next";
import Form from "next/form";
import type { ReactNode } from "react";
import type { TaskStatus } from "@kui/core/tasks";
import { Button, Panel, TaskCard, Text, type PanelState } from "../../design-system";
import styles from "./AdminTaskBoard.module.css";
import {
  categoryLabel,
  emptyColumnBody,
  formatDueOn,
  matchesSearch,
  statusLabel,
  type BoardCard,
  type BoardQueries,
} from "./model";
import { TryAgain } from "./TryAgain";

interface ColumnFrameProps {
  readonly status: TaskStatus;
  readonly state: PanelState;
  readonly children?: ReactNode;
}

export function ColumnFrame({ status, state, children }: ColumnFrameProps) {
  const label = statusLabel[status];
  return (
    <div className={styles["column"]}>
      <Text as="h2" variant="heading-h3" tone="primary">
        {label}
      </Text>
      <Panel label={label} state={state}>
        {children}
      </Panel>
    </div>
  );
}

interface BoardColumnProps {
  readonly status: TaskStatus;
  readonly queries: BoardQueries;
  readonly search: string;
  readonly path: Route;
  readonly taskHref: (id: string) => Route;
}

const errorState: PanelState = {
  kind: "error",
  title: "Couldn't load this column",
  body: "Something went wrong while loading. Your data is safe. Try again.",
  action: <TryAgain />,
};

const cardsState = (
  status: TaskStatus,
  all: readonly BoardCard[],
  shown: readonly BoardCard[],
  search: string,
  path: Route,
): PanelState => {
  if (all.length === 0) {
    return {
      kind: "empty",
      title: `No tasks in ${statusLabel[status]}`,
      body: emptyColumnBody[status],
      icon: "task",
    };
  }
  if (shown.length === 0) {
    return {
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
    };
  }
  return { kind: "content" };
};

export async function BoardColumn({ status, queries, search, path, taskHref }: BoardColumnProps) {
  const result = await queries.column(status);
  if (!result.ok) return <ColumnFrame status={status} state={errorState} />;
  const shown = result.value.filter((card) => matchesSearch(card.title, search));
  return (
    <ColumnFrame status={status} state={cardsState(status, result.value, shown, search, path)}>
      <ul className={styles["cards"]}>
        {shown.map((card) => (
          <li key={card.id}>
            <TaskCard
              variant="kanban"
              title={card.title}
              href={taskHref(card.id)}
              date={formatDueOn(card.dueOn)}
              meta={categoryLabel[card.category]}
            />
          </li>
        ))}
      </ul>
    </ColumnFrame>
  );
}
