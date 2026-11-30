import { cx } from "./cx";
import { ProgressBar } from "./ProgressBar";
import styles from "./ProjectProgressItem.module.css";
import { textStyle } from "./Text";

interface ProjectProgressItemProps {
  readonly name: string;
  readonly progress: number;
  readonly start: string;
  readonly end: string;
}

export function ProjectProgressItem({ name, progress, start, end }: ProjectProgressItemProps) {
  return (
    <div className={styles["item"]}>
      <p className={cx(styles["text"], textStyle("heading-h3"))}>{name}</p>
      <ProgressBar label={`${name} progress`} value={progress} />
      <dl className={styles["dates"]}>
        <div className={styles["date"]}>
          <dt className={cx(styles["text"], textStyle("micro-regular"))}>Project Start</dt>
          <dd className={cx(styles["text"], textStyle("micro-bold"))}>{start}</dd>
        </div>
        <div className={cx(styles["date"], styles["end"])}>
          <dt className={cx(styles["text"], textStyle("micro-regular"))}>Project Ends</dt>
          <dd className={cx(styles["text"], textStyle("micro-bold"))}>{end}</dd>
        </div>
      </dl>
    </div>
  );
}
