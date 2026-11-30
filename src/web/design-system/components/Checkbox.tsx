"use client";

import { useEffect, useRef, type InputHTMLAttributes } from "react";
import { cx } from "./cx";
import a11y from "./a11y.module.css";
import styles from "./Checkbox.module.css";
import { Icon } from "./Icon";
import { textStyle } from "./Text";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type"> {
  readonly label: string;
  readonly hideLabel?: boolean;
  readonly indeterminate?: boolean;
}

export function Checkbox({ label, hideLabel = false, indeterminate = false, ...rest }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current !== null) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className={cx(styles["wrapper"], textStyle("ui-body"))}>
      <span className={styles["control"]}>
        <input ref={ref} type="checkbox" className={styles["input"]} {...rest} />
        <span className={styles["box"]} aria-hidden="true">
          <Icon name="line-check" size="check" className={styles["check"]} />
          <Icon name="line-minus" size="check" className={styles["dash"]} />
        </span>
      </span>
      <span className={hideLabel ? a11y["visually-hidden"] : undefined}>{label}</span>
    </label>
  );
}
