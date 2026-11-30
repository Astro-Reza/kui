import type { InputHTMLAttributes } from "react";
import { cx } from "./cx";
import { Icon } from "./Icon";
import styles from "./SearchField.module.css";
import { textStyle } from "./Text";

interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "className" | "type" | "aria-label"
> {
  readonly label: string;
  readonly variant?: "sidebar" | "toolbar" | "compact";
}

export function SearchField({
  label,
  variant = "compact",
  placeholder = "Search",
  ...rest
}: SearchFieldProps) {
  const icon =
    variant === "compact" ? (
      <Icon name="line-search" tone="line" />
    ) : (
      <Icon name="search" tone={variant === "sidebar" ? "strong" : "default"} />
    );
  const text = variant === "compact" ? "ui-body" : variant === "sidebar" ? "body-large" : "heading-h3";
  return (
    <label className={cx(styles["field"], styles[variant])}>
      {variant !== "toolbar" && icon}
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        className={cx(styles["input"], textStyle(text))}
        {...rest}
      />
      {variant === "toolbar" && icon}
    </label>
  );
}
