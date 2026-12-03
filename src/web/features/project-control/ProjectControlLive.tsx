"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { InlineAlert, Select, TextField } from "../../design-system";
import { reactivateProject, setProjectPointsTarget, setProjectStatus } from "../../server/actions/projects";
import styles from "./ProjectControl.module.css";
import {
  actionMessage,
  choiceLabel,
  draftOf,
  planSave,
  statusChoices,
  targetEditable,
  typeLabel,
  type ProjectControlView,
  type ProjectDraft,
  type SaveStep,
  type StatusChoice,
} from "./model";
import { ProjectVolunteers } from "./ProjectVolunteers";

interface ProjectControlLiveProps {
  readonly view: ProjectControlView;
  readonly formId: string;
}

type ActionResult = { readonly ok: true } | { readonly ok: false; readonly error: string };

type Notice =
  | { readonly kind: "none" }
  | { readonly kind: "error"; readonly message: string }
  | { readonly kind: "unchanged" };

const perform = (id: string, step: SaveStep): Promise<ActionResult> => {
  switch (step.kind) {
    case "target":
      return setProjectPointsTarget({ id, pointsTarget: step.pointsTarget });
    case "status":
      return setProjectStatus({ id, to: step.to });
    case "reactivate":
      return reactivateProject({ id });
  }
};

const isChoice = (view: ProjectControlView, value: string): value is StatusChoice =>
  statusChoices(view).some((choice) => choice === value);

export function ProjectControlLive({ view, formId }: ProjectControlLiveProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<ProjectDraft>(() => draftOf(view));
  const [errors, setErrors] = useState<{ readonly pointsTarget?: string; readonly status?: string }>({});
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

  return (
    <article className={styles["panel"]} aria-label={`Project control · ${view.title}`} aria-busy={pending}>
      <form id={formId} className={styles["form"]} onSubmit={submit} noValidate>
        {notice.kind === "error" && <InlineAlert tone="danger" title={notice.message} />}
        {notice.kind === "unchanged" && <InlineAlert tone="info" title="There are no changes to save." />}
        <fieldset className={styles["fields"]} disabled={pending}>
          <TextField label="Project name" name="title" value={view.title} readOnly />
          <TextField label="Type" name="type" value={typeLabel[view.type]} readOnly />
          <TextField label="Start date" name="startsOn" type="date" value={view.startsOn} readOnly />
          <TextField label="End date" name="endsOn" type="date" value={view.endsOn} readOnly />
          <Select
            label="Status"
            name="status"
            layout="stacked"
            fullWidth
            value={draft.status}
            options={statusChoices(view).map((choice) => ({
              value: choice,
              label: choiceLabel(view.status, choice),
            }))}
            aria-invalid={errors.status !== undefined}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (isChoice(view, value)) setDraft({ ...draft, status: value });
            }}
          />
          <TextField
            label="Points target"
            name="pointsTarget"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={draft.pointsTarget}
            readOnly={!targetEditable(view)}
            {...(errors.pointsTarget === undefined ? {} : { error: errors.pointsTarget })}
            onChange={(event) => {
              setDraft({ ...draft, pointsTarget: event.currentTarget.value });
            }}
          />
        </fieldset>
      </form>
      <ProjectVolunteers view={view} />
    </article>
  );
}
