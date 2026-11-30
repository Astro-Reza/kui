import { useId, type SelectHTMLAttributes } from "react";
import { cx } from "./cx";
import { Icon } from "./Icon";
import styles from "./Select.module.css";
import { textStyle } from "./Text";

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "className" | "id" | "children" | "multiple"
> {
  readonly label: string;
  readonly options: readonly SelectOption[];
  readonly layout?: "inline" | "stacked";
  readonly fullWidth?: boolean;
}

export function Select({ label, options, layout = "inline", fullWidth = false, ...rest }: SelectProps) {
  const id = useId();
  return (
    <div
      className={cx(
        styles["wrapper"],
        styles[layout],
        layout === "inline" && styles["box"],
        fullWidth && styles["full"],
      )}
    >
      <label
        htmlFor={id}
        className={cx(
          layout === "inline" ? styles["inline-label"] : styles["stacked-label"],
          textStyle(layout === "inline" ? "ui-body" : "ui-body-medium"),
        )}
      >
        {label}
      </label>
      <div className={cx(styles["control"], layout === "stacked" && styles["box"])}>
        <select id={id} className={cx(styles["select"], textStyle("ui-body-medium"))} {...rest}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="line-chevron-down" tone="line" className={styles["chevron"]} />
      </div>
    </div>
  );
}
