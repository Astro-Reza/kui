"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import type { ProjectStatus } from "@kui/core/projects";
import { Button, InlineAlert, Text, TextField } from "../../design-system";
import { reactivateProject, setProjectPointsTarget, setProjectStatus } from "../../server/actions/projects";
import styles from "./ProjectControl.module.css";
import { actionMessage, statusAction, statusLabel, type ProjectControlView } from "./model";

interface ProjectControlLiveProps {
  readonly view: ProjectControlView;
}

const buttonLabel = (current: ProjectStatus, to: ProjectStatus): string => {
  if (current === "on_hold" && to === "in_progress") return "Resume";
  return statusAction[to] ?? statusLabel[to];
};

export function ProjectControlLive({ view }: ProjectControlLiveProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState(String(view.pointsTarget));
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

  const submitTarget = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(() => setProjectPointsTarget({ id: view.id, pointsTarget: Number(target) }));
  };

  return (
    <article className={styles["panel"]} aria-label={`Project control · ${view.title}`}>
      <header className={styles["header"]}>
        <Text as="h1" variant="heading-h2" tone="primary">
          {view.title}
        </Text>
        <Text as="p" variant="ui-body" tone="secondary">
          {statusLabel[view.status]}
        </Text>
      </header>

      {error !== null && <InlineAlert tone="danger" title={error} />}

      <section className={styles["section"]} aria-label="Project status">
        <Text as="h2" variant="heading-h3" tone="primary">
          Status
        </Text>
        <div className={styles["actions"]}>
          {view.allowedStatuses.map((status) => (
            <Button
              key={status}
              variant={status === "cancelled" ? "danger" : "secondary"}
              size="compact"
              disabled={pending}
              onClick={() => {
                run(() => setProjectStatus({ id: view.id, to: status }));
              }}
            >
              {buttonLabel(view.status, status)}
            </Button>
          ))}
          {view.status === "cancelled" && (
            <Button
              disabled={pending}
              onClick={() => {
                run(() => reactivateProject({ id: view.id }));
              }}
            >
              Reactivate project
            </Button>
          )}
        </div>
      </section>

      {view.status !== "cancelled" && (
        <section className={styles["section"]} aria-label="Points target">
          <Text as="h2" variant="heading-h3" tone="primary">
            Points target
          </Text>
          <form className={styles["row"]} onSubmit={submitTarget}>
            <TextField
              label="Target per volunteer"
              name="pointsTarget"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={target}
              onChange={(event) => {
                setTarget(event.currentTarget.value);
              }}
            />
            <Button size="compact" type="submit" disabled={pending}>
              Save target
            </Button>
          </form>
        </section>
      )}
    </article>
  );
}
