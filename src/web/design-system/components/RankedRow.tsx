import { Avatar } from "./Avatar";
import { cx } from "./cx";
import { divisionLabel, type Division } from "./division";
import { Meter } from "./Meter";
import styles from "./RankedRow.module.css";
import { textStyle } from "./Text";

interface RankedRowProps {
  readonly rank: number;
  readonly name: string;
  readonly division: Division;
  readonly points: number;
  readonly share: number;
}

export function RankedRow({ rank, name, division, points, share }: RankedRowProps) {
  return (
    <div className={styles["row"]}>
      <p className={cx(styles["rank"], textStyle("ui-caption-medium"))}>{rank}</p>
      <Avatar name={name} division={division} size="sm" />
      <div className={styles["info"]}>
        <div className={styles["top"]}>
          <p className={styles["group"]}>
            <span className={cx(styles["primary"], textStyle("ui-body-medium"))}>{name}</span>
            <span className={cx(styles["muted"], textStyle("ui-caption"))}>{divisionLabel[division]}</span>
          </p>
          <p className={cx(styles["primary"], textStyle("ui-body-medium"))}>{points}</p>
        </div>
        <Meter label={`${name} points`} value={share} />
      </div>
    </div>
  );
}
