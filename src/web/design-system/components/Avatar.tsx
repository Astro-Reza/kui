import { cx } from "./cx";
import styles from "./Avatar.module.css";
import type { Division } from "./division";
import { textStyle } from "./Text";

interface AvatarProps {
  readonly name: string;
  readonly division?: Division | undefined;
  readonly size?: "sm" | "md" | "lg";
}

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter((part) => part !== "")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

export function Avatar({ name, division, size = "md" }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cx(
        styles["avatar"],
        styles[size],
        division !== undefined && styles[division],
        textStyle(size === "lg" ? "ui-body-medium" : "ui-caption-medium"),
      )}
    >
      <span aria-hidden="true">{initials(name)}</span>
    </span>
  );
}
