import { Avatar } from "./Avatar";
import { cx } from "./cx";
import type { Division } from "./division";
import styles from "./DivisionHighlightCard.module.css";
import { DivisionTag } from "./DivisionTag";
import { textStyle } from "./Text";

interface HighlightStat {
  readonly label: string;
  readonly value: string;
}

interface DivisionHighlightCardProps {
  readonly division: Division;
  readonly eyebrow: string;
  readonly name: string;
  readonly subline: string;
  readonly stats: readonly HighlightStat[];
}

export function DivisionHighlightCard({
  division,
  eyebrow,
  name,
  subline,
  stats,
}: DivisionHighlightCardProps) {
  return (
    <article className={styles["card"]}>
      <div className={styles["top"]}>
        <DivisionTag division={division} />
        <p className={cx(styles["muted"], textStyle("ui-caption"))}>{eyebrow}</p>
      </div>
      <div className={styles["person"]}>
        <Avatar name={name} division={division} size="lg" />
        <div className={styles["identity"]}>
          <p className={cx(styles["name"], textStyle("ui-heading"))}>{name}</p>
          <p className={cx(styles["muted"], textStyle("ui-caption"))}>{subline}</p>
        </div>
      </div>
      <dl className={styles["stats"]}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles["stat"]}>
            <dt className={cx(styles["muted"], textStyle("ui-caption"))}>{stat.label}</dt>
            <dd className={cx(styles["value"], textStyle("ui-body-medium"))}>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
