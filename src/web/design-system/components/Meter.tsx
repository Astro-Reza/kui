import { cx } from "./cx";
import styles from "./Meter.module.css";

interface MeterProps {
  readonly label: string;
  readonly value: number;
  readonly tone?: "neutral" | "accent";
}

export function Meter({ label, value, tone = "neutral" }: MeterProps) {
  return (
    <meter
      aria-label={label}
      className={cx(styles["meter"], styles[tone])}
      value={Math.min(Math.max(value, 0), 1)}
      min={0}
      max={1}
    />
  );
}
