import type { ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";
import styles from "./SectionHeader.module.css";
import { textStyle } from "./Text";

interface SectionHeaderProps {
  readonly title: string;
  readonly as?: "h2" | "h3";
  readonly icon?: IconName | undefined;
  readonly action?: ReactNode;
}

export function SectionHeader({ title, as: Tag = "h2", icon, action }: SectionHeaderProps) {
  return (
    <div className={styles["header"]}>
      <Tag className={cx(styles["title"], textStyle("label-section"))}>
        {icon === undefined ? null : <Icon name={icon} size="section" tone="highlight" />}
        {title}
      </Tag>
      {action}
    </div>
  );
}
