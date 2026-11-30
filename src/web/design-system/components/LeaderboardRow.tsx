import { cx } from "./cx";
import styles from "./LeaderboardRow.module.css";
import { textStyle } from "./Text";

interface LeaderboardRowProps {
  readonly name: string;
  readonly points: string;
  readonly category?: string;
}

export function LeaderboardRow({ name, points, category }: LeaderboardRowProps) {
  if (category === undefined) {
    return (
      <div className={cx(styles["row"], styles["top"])}>
        <div className={styles["line"]}>
          <p className={cx(styles["text"], styles["name"], textStyle("heading-h3"))}>{name}</p>
          <p className={cx(styles["text"], textStyle("heading-h3"))}>{points}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={cx(styles["row"], styles["category"])}>
      <p className={cx(styles["text"], styles["name"], textStyle("caption-bold"))}>{category}</p>
      <div className={styles["line"]}>
        <p className={cx(styles["text"], styles["name"], textStyle("body-medium"))}>{name}</p>
        <p className={cx(styles["text"], textStyle("body-medium"))}>{points}</p>
      </div>
    </div>
  );
}
