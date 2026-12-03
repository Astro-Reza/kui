"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { InlineAlert, Select, Text, TextField } from "../../design-system";
import { advanceTask, reactivateTask, setBacklogReason, setTaskPoints } from "../../server/actions/tasks";
import { editFormId } from "./edit-sessions/controlRoute";
import styles from "./TaskControl.module.css";
import {
  actionMessage,
  categoryLabel,
  choiceLabel,
  draftOf,
  planSave,
  pointsEditable,
  statusChoices,
  type SaveStep,
  type StatusChoice,
  type TaskControlView,
  type TaskDraft,
} from "./model";
import { TaskVolunteers } from "./TaskVolunteers";

interface TaskControlLiveProps {
  readonly view: TaskControlView;
}

type ActionResult = { readonly ok: true } | { readonly ok: false; readonly error: string };

type Notice =
  | { readonly kind: "none" }
  | { readonly kind: "error"; readonly message: string }
  | { readonly kind: "unchanged" };

const perform = (id: string, step: SaveStep): Promise<ActionResult> => {
  switch (step.kind) {
    case "points":
      return setTaskPoints({ id, points: step.points });
    case "advance":
      return advanceTask({ id });
    case "reason":
      return setBacklogReason({ id, reason: step.reason });
    case "reactivate":
      return reactivateTask({ id });
  }
};

const isChoice = (view: TaskControlView, value: string): value is StatusChoice =>
  statusChoices(view).some((choice) => choice === value);

export function TaskControlLive({ view }: TaskControlLiveProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<TaskDraft>(() => draftOf(view));
  const [errors, setErrors] = useState<{ readonly points?: string; readonly status?: string }>({});
  const [notice, setNotice] = useState<Notice>({ kind: "none" });
  const [pending, startTransition] = useTransition();

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const plan = planSave(view, draft);
    if (!plan.ok) {
      setErrors(plan.errors);
      setNotice({ kind: "none" });
      return;
    }
    setErrors({});
    if (plan.steps.length === 0) {
      setNotice({ kind: "unchanged" });
      return;
    }
    startTransition(async () => {
      setNotice({ kind: "none" });
      for (const step of plan.steps) {
        const result = await perform(view.id, step);
        if (!result.ok) {
          setNotice({ kind: "error", message: actionMessage(result.error) });
          router.refresh();
          return;
        }
      }
      router.refresh();
    });
  };

  const editablePoints = pointsEditable(view);

  return (
    <article className={styles["panel"]} aria-label={`Task control · ${view.title}`} aria-busy={pending}>
      <form id={editFormId("task")} className={styles["form"]} onSubmit={submit} noValidate>
        {notice.kind === "error" && <InlineAlert tone="danger" title={notice.message} />}
        {notice.kind === "unchanged" && <InlineAlert tone="info" title="There are no changes to save." />}
        <fieldset className={styles["fields"]} disabled={pending}>
          <legend className={styles["legend"]}>
            <Text as="span" variant="ui-caption-medium" tone="subtle">
              {`${view.projectTitle} · ${categoryLabel[view.category]}`}
            </Text>
          </legend>
          <TextField label="Task name" name="title" value={view.title} readOnly />
          <TextField label="PIC" name="pic" value="" placeholder="Not tracked yet" readOnly />
          <TextField label="Date" name="dueOn" type="date" value={view.dueOn} readOnly />
          <Select
            label="Status"
            name="status"
            layout="stacked"
            fullWidth
            value={draft.status}
            options={statusChoices(view).map((choice) => ({ value: choice, label: choiceLabel[choice] }))}
            aria-invalid={errors.status !== undefined}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (isChoice(view, value)) setDraft({ ...draft, status: value });
            }}
          />
          <TextField
            label="Points"
            name="points"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={draft.points}
            readOnly={!editablePoints}
            {...(errors.points === undefined ? {} : { error: errors.points })}
            onChange={(event) => {
              setDraft({ ...draft, points: event.currentTarget.value });
            }}
          />
          <TextField label="Description" name="description" value="" placeholder="Not tracked yet" readOnly />
        </fieldset>
      </form>
      <TaskVolunteers view={view} />
    </article>
  );
}
