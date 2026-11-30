import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./SelectionBar.module.css";
import { textStyle } from "./Text";

interface SelectionBarProps {
  readonly summary: string;
  readonly children: ReactNode;
}

export function SelectionBar({ summary, children }: SelectionBarProps) {
  return (
    <div role="region" aria-label="Selection" className={styles["bar"]}>
      <p className={cx(styles["summary"], textStyle("ui-body-medium"))}>{summary}</p>
      <span className={styles["divider"]} aria-hidden="true" />
      <div className={styles["actions"]}>{children}</div>
    </div>
  );
}
