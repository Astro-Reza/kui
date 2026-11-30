import { useId, type InputHTMLAttributes } from "react";
import { cx } from "./cx";
import { textStyle } from "./Text";
import styles from "./TextField.module.css";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "id"> {
  readonly label: string;
  readonly error?: string;
  readonly invalid?: boolean;
}

export function TextField({ label, error, invalid = false, type = "text", ...rest }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hasError = invalid || error !== undefined;
  return (
    <div className={styles["field"]}>
      <label htmlFor={id} className={cx(styles["label"], textStyle("ui-body-medium"))}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        aria-invalid={hasError}
        aria-describedby={error === undefined ? undefined : errorId}
        className={cx(styles["input"], hasError && styles["invalid"], textStyle("ui-body"))}
        {...rest}
      />
      {error !== undefined && (
        <p id={errorId} className={cx(styles["error"], textStyle("ui-caption-medium"))}>
          {error}
        </p>
      )}
    </div>
  );
}
