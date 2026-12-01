import { cx } from "./cx";
import styles from "./Icon.module.css";
import { lineIcons, solidIcons, type LineIconName, type SolidIconName } from "./icons";

export type IconName = SolidIconName | LineIconName;

export type IconSize = "md" | "line" | "sort" | "check" | "section" | "account" | "notification";

export type IconTone =
  | "inherit"
  | "strong"
  | "default"
  | "line"
  | "muted"
  | "subtle"
  | "inverse"
  | "accent"
  | "highlight"
  | "on-accent"
  | "on-topbar"
  | "danger"
  | "success";

interface IconProps {
  readonly name: IconName;
  readonly size?: IconSize;
  readonly tone?: IconTone;
  readonly label?: string;
  readonly className?: string | undefined;
}

const isLine = (name: IconName): name is LineIconName => name in lineIcons;

export function Icon({ name, size, tone = "inherit", label, className }: IconProps) {
  const a11y = label === undefined ? { "aria-hidden": true } : { role: "img", "aria-label": label };
  if (isLine(name)) {
    return (
      <svg
        viewBox="0 0 18 18"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cx(styles["icon"], styles[size ?? "line"], styles[`tone-${tone}`], className)}
        focusable="false"
        {...a11y}
      >
        <path d={lineIcons[name]} />
      </svg>
    );
  }
  const glyph = solidIcons[name];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cx(styles["icon"], styles[size ?? "md"], styles[`tone-${tone}`], className)}
      focusable="false"
      {...a11y}
    >
      <path
        d={glyph.d}
        fillRule={glyph.evenOdd ? "evenodd" : undefined}
        clipRule={glyph.evenOdd ? "evenodd" : undefined}
      />
    </svg>
  );
}
