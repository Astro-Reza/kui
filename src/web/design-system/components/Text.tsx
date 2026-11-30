import type { ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Text.module.css";
import type from "./typography.module.css";

export type TextStyle =
  | "display-stat"
  | "heading-h2"
  | "heading-h3"
  | "body-large"
  | "body-medium"
  | "label-section"
  | "body-small"
  | "caption-bold"
  | "caption-regular"
  | "micro-bold"
  | "micro-regular"
  | "ui-display"
  | "ui-metric"
  | "ui-title"
  | "ui-heading"
  | "ui-body"
  | "ui-body-medium"
  | "ui-caption"
  | "ui-caption-medium";

export type TextTone =
  "primary" | "secondary" | "subtle" | "muted" | "accent" | "success" | "danger" | "on-topbar" | "inherit";

export const textStyle = (style: TextStyle): string | undefined => type[style];

interface TextProps {
  readonly as?: "p" | "span" | "h1" | "h2" | "h3" | "h4" | "strong" | "label";
  readonly variant: TextStyle;
  readonly tone?: TextTone;
  readonly align?: "start" | "center" | "end";
  readonly className?: string | undefined;
  readonly children: ReactNode;
}

export function Text({
  as: Tag = "p",
  variant,
  tone = "inherit",
  align = "start",
  className,
  children,
}: TextProps) {
  return (
    <Tag className={cx(type[variant], styles[tone], styles[`align-${align}`], className)}>{children}</Tag>
  );
}
