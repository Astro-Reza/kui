import styles from "./ProgressBar.module.css";

interface ProgressBarProps {
  readonly label: string;
  readonly value: number;
}

export function ProgressBar({ label, value }: ProgressBarProps) {
  return (
    <progress
      aria-label={label}
      className={styles["progress"]}
      value={Math.min(Math.max(value, 0), 1)}
      max={1}
    />
  );
}
