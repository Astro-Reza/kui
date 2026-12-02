import type { Route } from "next";
import Link from "next/link";
import { cx } from "./cx";
import styles from "./ProjectCard.module.css";
import { textStyle } from "./Text";

interface ProjectCardProps {
  readonly title: string;
  readonly href: Route;
  readonly edited: string;
  readonly dates: string;
  readonly type: string;
  readonly contributors: string;
}

export function ProjectCard({ title, href, edited, dates, type, contributors }: ProjectCardProps) {
  return (
    <Link href={href} className={styles["card"]}>
      <div className={styles["header"]}>
        <h3 className={cx(styles["text"], textStyle("heading-h2"), styles["name"])}>{title}</h3>
        <p className={cx(styles["text"], textStyle("caption-regular"))}>{edited}</p>
      </div>
      <div className={styles["details"]}>
        <hr className={styles["divider"]} />
        <div className={styles["meta"]}>
          <p className={cx(styles["text"], textStyle("label-section"))}>{dates}</p>
          <p className={cx(styles["info"], styles["text"], textStyle("label-section"))}>
            <span>{type}</span>
            <span>| {contributors}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
