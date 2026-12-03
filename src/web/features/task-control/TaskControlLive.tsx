"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import type { BacklogReason } from "@kui/core/tasks";
import { backlogReasons } from "@kui/core/tasks";
import { Button, InlineAlert, Select, Text, TextField } from "../../design-system";
import {
  advanceTask,
  reactivateTask,
  reviewEnrollment,
  setBacklogReason,
  setTaskPoints,
} from "../../server/actions/tasks";
import styles from "./TaskControl.module.css";
import {
  actionMessage,
  advanceLabel,
  backlogLabels,
  canAdvance,
  statusLabel,
  type TaskControlView,
} from "./model";

interface TaskControlLiveProps {
  readonly view: TaskControlView;
}

export function TaskControlLive({ view }: TaskControlLiveProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [points, setPoints] = useState(String(view.points));
  const [pending, startTransition] = useTransition();

  const run = (work: () => Promise<{ ok: boolean; error?: string }>) => {
    startTransition(async () => {
      setError(null);
      const result = await work();
      if (!result.ok) {
        setError(actionMessage(result.error ?? "unavailable"));
        return;
      }
      router.refresh();
    });
  };

  const submitPoints = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(() => setTaskPoints({ id: view.id, points: Number(points) }));
  };

  const inReview = view.enrollments.filter((row) => row.state === "in_review");
  const finished = view.status === "finished";

  return (
    <article className={styles["panel"]} aria-label={`Task control · ${view.title}`}>
      <header className={styles["header"]}>
        <Text as="h1" variant="heading-h2" tone="primary">
          {view.title}
        </Text>
        <Text as="p" variant="ui-body" tone="secondary">
          {view.projectTitle}
        </Text>
        <div className={styles["meta"]}>
          <Text as="span" variant="ui-caption-medium" tone="subtle">
            {statusLabel[view.status]}
            {view.status === "backlog" && view.backlogReason !== "none"
              ? ` · ${backlogLabels[view.backlogReason]}`
              : ""}
          </Text>
          <Text as="span" variant="ui-caption-medium" tone="subtle">
            {view.points} points
          </Text>
        </div>
      </header>

      {error !== null && <InlineAlert tone="danger" title={error} />}

      {!finished && (
        <section className={styles["section"]} aria-label="Active controls">
          {canAdvance(view) && (
            <Button
              disabled={pending}
              onClick={() => {
                run(() => advanceTask({ id: view.id }));
              }}
            >
              {advanceLabel(view.status)}
            </Button>
          )}
          {view.status === "backlog" && view.backlogReason !== "cancelled" && (
            <Select
              label="Backlog reason"
              value={view.backlogReason}
              options={backlogReasons.map((reason) => ({ value: reason, label: backlogLabels[reason] }))}
              onChange={(event) => {
                const reason = event.currentTarget.value as BacklogReason;
                run(() => setBacklogReason({ id: view.id, reason }));
              }}
              disabled={pending}
              layout="stacked"
              fullWidth
            />
          )}
          {view.backlogReason === "cancelled" && (
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => {
                run(() => reactivateTask({ id: view.id }));
              }}
            >
              Reactivate task
            </Button>
          )}
          {view.backlogReason !== "cancelled" && (
            <form className={styles["row"]} onSubmit={submitPoints}>
              <TextField
                label="Points"
                name="points"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={points}
                onChange={(event) => {
                  setPoints(event.currentTarget.value);
                }}
              />
              <Button size="compact" type="submit" disabled={pending}>
                Save points
              </Button>
            </form>
          )}
        </section>
      )}

      {finished && (
        <section className={styles["section"]} aria-label="Point confirmation">
          <Text as="h2" variant="heading-h3" tone="primary">
            Confirm points
          </Text>
          {inReview.length === 0 ? (
            <Text as="p" variant="body-large" tone="secondary">
              Every enrollment on this task has been reviewed.
            </Text>
          ) : (
            <ul className={styles["review-list"]}>
              {inReview.map((row) => (
                <li key={row.id} className={styles["review-item"]}>
                  <Text as="span" variant="ui-body-medium" tone="primary">
                    {row.name}
                  </Text>
                  <div className={styles["review-actions"]}>
                    <Button
                      size="compact"
                      variant="secondary"
                      disabled={pending}
                      onClick={() => {
                        run(() => reviewEnrollment({ id: row.id, decision: "reject" }));
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      size="compact"
                      disabled={pending}
                      onClick={() => {
                        run(() => reviewEnrollment({ id: row.id, decision: "confirm" }));
                      }}
                    >
                      Confirm
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </article>
  );
}
