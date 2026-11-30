import type { ReactNode } from "react";
import a11y from "./a11y.module.css";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import type { IconName } from "./Icon";
import styles from "./Panel.module.css";
import { SkeletonGroup, type SkeletonLayout } from "./Skeleton";

export type PanelState =
  | { readonly kind: "content" }
  | {
      readonly kind: "empty";
      readonly title: string;
      readonly body: string;
      readonly icon?: IconName;
      readonly action?: ReactNode;
    }
  | {
      readonly kind: "no-results";
      readonly title: string;
      readonly body: string;
      readonly action?: ReactNode;
    }
  | { readonly kind: "loading"; readonly layout: SkeletonLayout; readonly count?: number }
  | { readonly kind: "error"; readonly title: string; readonly body?: string; readonly action?: ReactNode };

interface PanelProps {
  readonly label: string;
  readonly header?: ReactNode;
  readonly state?: PanelState;
  readonly children?: ReactNode;
}

const body = (state: PanelState, children: ReactNode): ReactNode => {
  switch (state.kind) {
    case "content":
      return children;
    case "empty":
      return (
        <EmptyState
          title={state.title}
          body={state.body}
          icon={state.icon ?? "projects"}
          action={state.action}
        />
      );
    case "no-results":
      return <EmptyState title={state.title} body={state.body} icon="search" action={state.action} />;
    case "loading":
      return (
        <>
          <span role="status" className={a11y["visually-hidden"]}>
            Loading
          </span>
          <SkeletonGroup layout={state.layout} count={state.count ?? 3} />
        </>
      );
    case "error":
      return <ErrorState title={state.title} body={state.body} action={state.action} />;
  }
};

export function Panel({ label, header, state = { kind: "content" }, children }: PanelProps) {
  return (
    <section
      aria-label={label}
      aria-busy={state.kind === "loading"}
      data-state={state.kind}
      className={styles["panel"]}
    >
      {header}
      {body(state, children)}
    </section>
  );
}
