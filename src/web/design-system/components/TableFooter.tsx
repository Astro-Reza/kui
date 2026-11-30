import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./TableFooter.module.css";
import { textStyle } from "./Text";

interface TableFooterProps {
  readonly summary: string;
  readonly children?: ReactNode;
}

export function TableFooter({ summary, children }: TableFooterProps) {
  return (
    <div className={styles["footer"]}>
      <p className={cx(styles["summary"], textStyle("ui-body"))}>{summary}</p>
      {children}
    </div>
  );
}
