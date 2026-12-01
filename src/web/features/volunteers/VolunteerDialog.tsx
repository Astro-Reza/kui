"use client";

import { useState, type SubmitEvent } from "react";
import { Button, Dialog, InlineAlert, SegmentedControl, Select, Text, TextField } from "../../design-system";
import {
  actionMessage,
  divisionName,
  fieldOfError,
  divisions,
  positionOf,
  roleName,
  roleOf,
  roles,
  validateDraft,
  type DraftErrors,
  type Outcome,
  type Role,
  type VolunteerDivision,
  type VolunteerDraft,
} from "./model";
import styles from "./volunteers.module.css";

interface VolunteerDialogProps {
  readonly mode: "add" | "edit";
  readonly initial: VolunteerDraft;
  readonly onSave: (draft: VolunteerDraft) => Promise<Outcome>;
  readonly onClose: () => void;
}

const isDivision = (value: string): value is VolunteerDivision =>
  divisions.some((division) => division === value);

const isRole = (value: string): value is Role => roles.some((role) => role === value);

export function VolunteerDialog({ mode, initial, onSave, onClose }: VolunteerDialogProps) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const formId = `volunteer-${mode}-form`;
  const role = roleOf(draft.position);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setPending(true);
    setFailure(null);
    const outcome = await onSave(draft);
    setPending(false);
    if (outcome.ok) {
      onClose();
      return;
    }
    const field = fieldOfError(outcome.error);
    if (field === null) setFailure(actionMessage(outcome.error));
    else setErrors({ [field]: actionMessage(outcome.error) });
  };

  const text = (field: "name" | "username" | "nim" | "email") => ({
    value: draft[field],
    error: errors[field],
    onChange: (event: { readonly currentTarget: HTMLInputElement }) => {
      setDraft({ ...draft, [field]: event.currentTarget.value });
    },
  });

  return (
    <Dialog
      open
      title={mode === "add" ? "Add volunteer" : "Edit volunteer"}
      onClose={onClose}
      footer={
        <>
          <Button size="compact" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button size="compact" type="submit" form={formId} disabled={pending}>
            {mode === "add" ? "Add volunteer" : "Save changes"}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        className={styles["form"]}
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        {failure !== null && <InlineAlert tone="danger" title={failure} />}
        <TextField label="Full name" placeholder="e.g. Nadia Kusuma Wardhani" {...withError(text("name"))} />
        <div className={styles["pair"]}>
          <TextField
            label="Username"
            placeholder="e.g. nadia.kusuma"
            autoComplete="off"
            {...withError(text("username"))}
          />
          <TextField
            label="NIM"
            placeholder="e.g. 1501620031"
            inputMode="numeric"
            {...withError(text("nim"))}
          />
        </div>
        <TextField
          label="Email"
          type="email"
          placeholder="name@mhs.unj.ac.id"
          {...withError(text("email"))}
        />
        <fieldset className={styles["fieldset"]}>
          <legend className={styles["legend"]}>
            <Text as="span" variant="ui-body-medium" tone="secondary">
              Division
            </Text>
          </legend>
          <SegmentedControl
            label="Division"
            name={`${formId}-division`}
            segments={divisions.map((division) => ({ value: division, label: divisionName[division] }))}
            value={draft.division}
            onChange={(value) => {
              if (isDivision(value))
                setDraft({ ...draft, division: value, position: positionOf(role, value) });
            }}
          />
        </fieldset>
        <Select
          label="Position"
          layout="stacked"
          fullWidth
          options={roles.map((item) => ({ value: item, label: roleName[item] }))}
          value={role}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (isRole(value)) setDraft({ ...draft, position: positionOf(value, draft.division) });
          }}
        />
      </form>
    </Dialog>
  );
}

interface FieldBinding {
  readonly value: string;
  readonly error: string | undefined;
  readonly onChange: (event: { readonly currentTarget: HTMLInputElement }) => void;
}

const withError = ({ value, error, onChange }: FieldBinding) =>
  error === undefined ? { value, onChange } : { value, onChange, error };
