import type { Route } from "next";
import Link from "next/link";
import { cx } from "./cx";
import styles from "./TaskCard.module.css";
import { textStyle } from "./Text";

interface TaskCardProps {
  readonly title: string;
  readonly href: Route;
  readonly date: string;
  readonly meta: string;
  readonly variant?: "list" | "kanban";
}

export function TaskCard({ title, href, date, meta, variant = "list" }: TaskCardProps) {
  return (
    <Link href={href} className={cx(styles["card"], styles[variant])}>
      <h3 className={cx(styles["text"], textStyle("heading-h3"))}>{title}</h3>
      <div className={styles["meta"]}>
        <p className={cx(styles["text"], textStyle("caption-regular"))}>{date}</p>
        <p className={cx(styles["text"], textStyle("caption-regular"))}>{meta}</p>
      </div>
    </Link>
  );
}
