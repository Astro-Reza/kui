import { cx } from "./cx";
import styles from "./LegendRow.module.css";
import { textStyle } from "./Text";

export type LegendSwatch = "accent" | "neutral" | "muted" | "head" | "hospitality" | "media" | "admin";

interface LegendRowProps {
  readonly swatch: LegendSwatch;
  readonly label: string;
  readonly value: string;
  readonly share: string;
}

export function LegendRow({ swatch, label, value, share }: LegendRowProps) {
  return (
    <div className={styles["row"]}>
      <span className={cx(styles["swatch"], styles[swatch])} aria-hidden="true" />
      <p className={cx(styles["label"], textStyle("ui-body"))}>{label}</p>
      <p className={cx(styles["value"], textStyle("ui-body-medium"))}>{value}</p>
      <p className={cx(styles["share"], textStyle("ui-caption"))}>{share}</p>
    </div>
  );
}
