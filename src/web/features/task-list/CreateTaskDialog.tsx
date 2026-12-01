"use client";

import { useState, useTransition, type SyntheticEvent } from "react";
import type { TaskCategory } from "@kui/core/tasks";
import { Button, Dialog, InlineAlert, SegmentedControl, Select, Text, TextField } from "../../design-system";
import { createTask } from "../../server/actions/tasks";
import { categoryLabel, type ProjectOption } from "./model";
import styles from "./TaskList.module.css";

type FieldError = "invalid_title" | "invalid_points" | "invalid_spots" | "invalid_input";

const fieldMessages: Readonly<Record<FieldError, string>> = {
  invalid_title: "Enter a task title.",
  invalid_points: "Points must be a whole number, 0 or more.",
  invalid_spots: "Spots must be a whole number, 1 or more.",
  invalid_input: "Check the due date, points and spots.",
};

const isFieldError = (error: string): error is FieldError => error in fieldMessages;

const categories: readonly TaskCategory[] = ["general", "media_design", "administration"];

interface CreateTaskDialogProps {
  readonly projects: readonly ProjectOption[];
  readonly category: TaskCategory;
  readonly placement: "toolbar" | "empty";
}

const formId = "create-task-form";

export function CreateTaskDialog({ projects, category, placement }: CreateTaskDialogProps) {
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
      projectId: text("projectId"),
      title: text("title"),
      category: text("category"),
      dueOn: text("dueOn"),
      points: Number(text("points")),
      spots: Number(text("spots")),
    };
    startTransition(async () => {
      const result = await createTask(input);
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
          disabled={projects.length === 0}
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
          disabled={projects.length === 0}
          onClick={() => {
            setOpen(true);
          }}
        >
          Create task
        </Button>
      )}
      <Dialog
        open={open}
        title="Create task"
        onClose={close}
        footer={
          <>
            <Button size="compact" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button size="compact" type="submit" form={formId} disabled={pending}>
              {pending ? "Creating…" : "Create task"}
            </Button>
          </>
        }
      >
        {open && (
          <form id={formId} className={styles["form"]} onSubmit={submit} noValidate>
            {formError !== null && (
              <InlineAlert
                tone="danger"
                title="Couldn't create the task"
                body={
                  formError === "unauthorized"
                    ? "Only admins can create tasks."
                    : "Something went wrong. Your data is safe. Try again."
                }
              />
            )}
            <Select
              label="Project"
              name="projectId"
              layout="stacked"
              fullWidth
              options={projects.map((project) => ({ value: project.id, label: project.title }))}
            />
            <TextField
              label="Task title"
              name="title"
              placeholder="e.g. Certificate Data Check"
              {...(fieldError === "invalid_title" ? { error: fieldMessages.invalid_title } : {})}
            />
            <div className={styles["field"]}>
              <Text as="span" variant="ui-body-medium" tone="secondary">
                Category
              </Text>
              <SegmentedControl
                label="Category"
                name="category"
                defaultValue={category}
                segments={categories.map((value) => ({ value, label: categoryLabel[value] }))}
              />
            </div>
            <div className={styles["row"]}>
              <TextField
                label="Due date"
                name="dueOn"
                type="date"
                required
                {...(fieldError === "invalid_input" ? { error: fieldMessages.invalid_input } : {})}
              />
              <TextField
                label="Points"
                name="points"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                {...(fieldError === "invalid_points" ? { error: fieldMessages.invalid_points } : {})}
              />
              <TextField
                label="Spots"
                name="spots"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                {...(fieldError === "invalid_spots" ? { error: fieldMessages.invalid_spots } : {})}
              />
            </div>
            <Text variant="ui-caption-medium" tone="muted">
              New tasks start in Backlog. Points can change until the task is Finished.
            </Text>
          </form>
        )}
      </Dialog>
    </>
  );
}
