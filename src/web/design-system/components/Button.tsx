import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Button.module.css";
import { Icon, type IconName } from "./Icon";
import { textStyle } from "./Text";

export type ButtonVariant = "primary" | "secondary" | "danger";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> {
  readonly variant?: ButtonVariant;
  readonly size?: "default" | "compact";
  readonly icon?: IconName;
  readonly iconPosition?: "start" | "end";
  readonly fullWidth?: boolean;
  readonly children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "default",
  icon,
  iconPosition = "start",
  fullWidth = false,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const glyph = icon === undefined ? null : <Icon name={icon} size={size === "compact" ? "line" : "md"} />;
  return (
    <button
      type={type}
      className={cx(
        styles["button"],
        styles[size],
        styles[`${variant}-${size}`],
        fullWidth && styles["full"],
        textStyle(size === "compact" ? "ui-body-medium" : "heading-h3"),
      )}
      {...rest}
    >
      {iconPosition === "start" && glyph}
      <span>{children}</span>
      {iconPosition === "end" && glyph}
    </button>
  );
}
