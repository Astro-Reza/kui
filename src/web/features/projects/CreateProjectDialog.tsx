"use client";

import { useState, useTransition, type SyntheticEvent } from "react";
import type { ProjectType } from "@kui/core/projects";
import { Button, Dialog, InlineAlert, Select, TextField } from "../../design-system";
import { createProject } from "../../server/actions/projects";
import styles from "./AdminProjects.module.css";

type FieldError = "invalid_title" | "invalid_dates" | "invalid_target" | "invalid_input";

const fieldMessages: Readonly<Record<FieldError, string>> = {
  invalid_title: "Enter a project title.",
  invalid_dates: "End date must be on or after the start date.",
  invalid_target: "Points target must be a whole number, 0 or more.",
  invalid_input: "Check the dates and points target.",
};

const isFieldError = (error: string): error is FieldError => error in fieldMessages;

const types: readonly ProjectType[] = ["camp", "event", "conference", "other"];

const typeLabels: Readonly<Record<ProjectType, string>> = {
  camp: "Camp",
  event: "Event",
  conference: "Conference",
  other: "Other",
};

interface CreateProjectDialogProps {
  readonly placement: "toolbar" | "empty";
}

const formId = "create-project-form";

export function CreateProjectDialog({ placement }: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const close = () => {
    setOpen(false);
    setError(null);
  };
  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => {
      const value = form.get(name);
      return typeof value === "string" ? value : "";
    };
    const input = {
      title: text("title"),
      type: text("type"),
      startsOn: text("startsOn"),
      endsOn: text("endsOn"),
      pointsTarget: Number(text("pointsTarget")),
    };
    startTransition(async () => {
      const result = await createProject(input);
      if (result.ok) close();
      else setError(result.error);
    });
  };
  const fieldError = error !== null && isFieldError(error) ? error : null;
  const formError = error !== null && fieldError === null ? error : null;
  return (
    <>
      {placement === "toolbar" ? (
        <Button
          icon="plus"
          iconPosition="end"
          onClick={() => {
            setOpen(true);
          }}
        >
          Create
        </Button>
      ) : (
        <Button
          size="compact"
          variant="secondary"
          onClick={() => {
            setOpen(true);
          }}
        >
          Create project
        </Button>
      )}
      <Dialog
        open={open}
        title="Create project"
        onClose={close}
        footer={
          <>
            <Button size="compact" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button size="compact" type="submit" form={formId} disabled={pending}>
              {pending ? "Creating…" : "Create project"}
            </Button>
          </>
        }
      >
        {open && (
          <form id={formId} className={styles["form"]} onSubmit={submit} noValidate>
            {formError !== null && (
              <InlineAlert
                tone="danger"
                title="Couldn't create the project"
                body={
                  formError === "unauthorized"
                    ? "Only admins can create projects."
                    : "Something went wrong. Your data is safe. Try again."
                }
              />
            )}
            <TextField
              label="Project title"
              name="title"
              placeholder="e.g. Asia Youth Summit"
              {...(fieldError === "invalid_title" ? { error: fieldMessages.invalid_title } : {})}
            />
            <Select
              label="Type"
              name="type"
              layout="stacked"
              fullWidth
              defaultValue="event"
              options={types.map((value) => ({ value, label: typeLabels[value] }))}
            />
            <div className={styles["row"]}>
              <TextField
                label="Start date"
                name="startsOn"
                type="date"
                required
                {...(fieldError === "invalid_dates" || fieldError === "invalid_input"
                  ? { error: fieldMessages.invalid_dates }
                  : {})}
              />
              <TextField
                label="End date"
                name="endsOn"
                type="date"
                required
                {...(fieldError === "invalid_dates" || fieldError === "invalid_input"
                  ? { error: fieldMessages.invalid_dates }
                  : {})}
              />
            </div>
            <TextField
              label="Points target"
              name="pointsTarget"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              {...(fieldError === "invalid_target" ? { error: fieldMessages.invalid_target } : {})}
            />
          </form>
        )}
      </Dialog>
    </>
  );
}
