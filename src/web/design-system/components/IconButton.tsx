import type { ButtonHTMLAttributes } from "react";
import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";
import styles from "./IconButton.module.css";

interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "children" | "aria-label"
> {
  readonly icon: IconName;
  readonly label: string;
  readonly tone?: "neutral" | "danger";
}

export function IconButton({ icon, label, tone = "neutral", type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(styles["button"], styles[tone])}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
