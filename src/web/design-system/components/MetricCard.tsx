import { cx } from "./cx";
import styles from "./MetricCard.module.css";
import { textStyle } from "./Text";

interface MetricCardProps {
  readonly label: string;
  readonly value: string;
  readonly delta: string;
  readonly trend: "up" | "down" | "flat";
  readonly comparison: string;
}

export function MetricCard({ label, value, delta, trend, comparison }: MetricCardProps) {
  return (
    <div className={styles["card"]}>
      <p className={cx(styles["label"], textStyle("ui-body"))}>{label}</p>
      <p className={cx(styles["value"], textStyle("ui-metric"))}>{value}</p>
      <p className={styles["change"]}>
        <span className={cx(styles[trend], textStyle("ui-caption-medium"))}>{delta}</span>
        <span className={cx(styles["comparison"], textStyle("ui-caption"))}>{comparison}</span>
      </p>
    </div>
  );
}
