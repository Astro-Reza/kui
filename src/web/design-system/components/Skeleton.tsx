import { cx } from "./cx";
import styles from "./Skeleton.module.css";

export type SkeletonWidth = "full" | "xl" | "lg" | "md" | "sm" | "xs";

interface SkeletonProps {
  readonly width?: SkeletonWidth;
  readonly height?: "sm" | "md" | "lg";
  readonly shape?: "bar" | "circle";
}

export function Skeleton({ width = "full", height = "md", shape = "bar" }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        styles["skeleton"],
        shape === "circle" ? styles["circle"] : cx(styles[`w-${width}`], styles[`h-${height}`]),
      )}
    />
  );
}

export type SkeletonLayout = "list" | "table" | "cards" | "kanban" | "chart";

interface SkeletonGroupProps {
  readonly layout: SkeletonLayout;
  readonly count?: number;
}

const listWidths: readonly SkeletonWidth[] = ["lg", "md", "md", "sm"];
const tableWidths: readonly SkeletonWidth[] = ["md", "sm", "sm", "xs"];

export function SkeletonGroup({ layout, count = 3 }: SkeletonGroupProps) {
  const rows = Array.from({ length: count }, (_, index) => index);
  switch (layout) {
    case "list":
      return (
        <div className={styles["stack"]}>
          {rows.map((row) => (
            <div key={row} className={styles["list-row"]}>
              <Skeleton width={listWidths[row % listWidths.length] ?? "lg"} height="lg" />
              <Skeleton width="sm" height="sm" />
            </div>
          ))}
        </div>
      );
    case "table":
      return (
        <div className={styles["stack"]}>
          <div className={styles["table-head"]}>
            <Skeleton width="sm" height="sm" />
            <Skeleton width="xs" height="sm" />
            <Skeleton width="xs" height="sm" />
          </div>
          {rows.map((row) => (
            <div key={row} className={styles["table-row"]}>
              <Skeleton shape="circle" />
              <Skeleton width={tableWidths[row % tableWidths.length] ?? "md"} />
              <Skeleton width="xs" />
              <Skeleton width="xs" />
            </div>
          ))}
        </div>
      );
    case "cards":
      return (
        <div className={styles["cards"]}>
          {rows.map((row) => (
            <div key={row} className={styles["card"]}>
              <Skeleton width="md" height="sm" />
              <Skeleton width="sm" height="lg" />
            </div>
          ))}
        </div>
      );
    case "kanban":
      return (
        <div className={styles["stack"]}>
          {rows.map((row) => (
            <div key={row} className={styles["kanban-card"]}>
              <Skeleton width={listWidths[row % listWidths.length] ?? "lg"} height="lg" />
              <div className={styles["between"]}>
                <Skeleton width="sm" height="sm" />
                <Skeleton width="xs" height="sm" />
              </div>
            </div>
          ))}
        </div>
      );
    case "chart":
      return (
        <div className={styles["chart"]}>
          {["sm", "lg", "md", "xl", "md", "lg", "full"].map((size, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={cx(styles["skeleton"], styles["bar"], styles[`bar-${size}`])}
            />
          ))}
        </div>
      );
  }
}
