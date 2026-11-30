import { cx } from "./cx";
import { divisionLabel, type Division } from "./division";
import styles from "./DivisionTag.module.css";
import { textStyle } from "./Text";

interface DivisionTagProps {
  readonly division: Division;
}

export function DivisionTag({ division }: DivisionTagProps) {
  return (
    <span className={cx(styles["tag"], textStyle("ui-body"))}>
      <span className={cx(styles["dot"], styles[division])} aria-hidden="true" />
      {divisionLabel[division]}
    </span>
  );
}
