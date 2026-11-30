import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./PanelHeader.module.css";
import { textStyle } from "./Text";

interface PanelHeaderProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly as?: "h2" | "h3";
  readonly action?: ReactNode;
}

export function PanelHeader({ title, subtitle, as: Tag = "h2", action }: PanelHeaderProps) {
  return (
    <div className={styles["header"]}>
      <div className={styles["text"]}>
        <Tag className={cx(styles["title"], textStyle("ui-heading"))}>{title}</Tag>
        {subtitle !== undefined && (
          <p className={cx(styles["subtitle"], textStyle("ui-caption"))}>{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
