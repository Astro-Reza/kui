import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./EmptyState.module.css";
import { Icon, type IconName } from "./Icon";
import { textStyle } from "./Text";

interface EmptyStateProps {
  readonly title: string;
  readonly body: string;
  readonly icon?: IconName;
  readonly action?: ReactNode;
}

export function EmptyState({ title, body, icon = "projects", action }: EmptyStateProps) {
  return (
    <div className={styles["state"]}>
      <div className={cx(styles["icon"], styles["empty"])}>
        <Icon name={icon} tone="muted" />
      </div>
      <p className={cx(styles["title"], textStyle("ui-heading"))}>{title}</p>
      <p className={cx(styles["body"], textStyle("ui-body"))}>{body}</p>
      {action}
    </div>
  );
}
