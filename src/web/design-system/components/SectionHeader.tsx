import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./SectionHeader.module.css";
import { textStyle } from "./Text";

interface SectionHeaderProps {
  readonly title: string;
  readonly as?: "h2" | "h3";
  readonly action?: ReactNode;
}

export function SectionHeader({ title, as: Tag = "h2", action }: SectionHeaderProps) {
  return (
    <div className={styles["header"]}>
      <Tag className={cx(styles["title"], textStyle("label-section"))}>{title}</Tag>
      {action}
    </div>
  );
}
