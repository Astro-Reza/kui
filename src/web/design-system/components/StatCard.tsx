import { cx } from "./cx";
import styles from "./StatCard.module.css";
import { textStyle } from "./Text";

interface StatCardProps {
  readonly label: string;
  readonly value: string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <div className={styles["card"]}>
      <p className={cx(styles["label"], textStyle("body-small"))}>{label}</p>
      <p className={cx(styles["value"], textStyle("display-stat"))}>{value}</p>
    </div>
  );
}
