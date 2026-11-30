import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./EmptyState.module.css";
import { Icon } from "./Icon";
import { textStyle } from "./Text";

interface ErrorStateProps {
  readonly title: string;
  readonly body?: string | undefined;
  readonly action?: ReactNode;
}

export function ErrorState({
  title,
  body = "Something went wrong while loading. The rest of the page still works.",
  action,
}: ErrorStateProps) {
  return (
    <div className={styles["state"]} role="alert">
      <div className={cx(styles["icon"], styles["error"])}>
        <Icon name="line-x" tone="danger" />
      </div>
      <p className={cx(styles["title"], textStyle("ui-heading"))}>{title}</p>
      <p className={cx(styles["body"], textStyle("ui-body"))}>{body}</p>
      {action}
    </div>
  );
}
