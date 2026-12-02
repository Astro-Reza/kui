"use client";

import type { MouseEvent, ReactNode } from "react";
import { moveFocusWithArrows } from "./arrowFocus";
import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";
import styles from "./Menu.module.css";
import { textStyle } from "./Text";

interface MenuProps {
  readonly id: string;
  readonly label: string;
  readonly header?: ReactNode;
  readonly children: ReactNode;
}

export function Menu({ id, label, header, children }: MenuProps) {
  return (
    <div id={id} popover="auto" className={styles["menu"]}>
      {header !== undefined && (
        <>
          <div className={styles["header"]}>{header}</div>
          <hr className={styles["divider"]} />
        </>
      )}
      <div
        role="menu"
        aria-label={label}
        className={styles["items"]}
        onKeyDown={(event) => {
          moveFocusWithArrows(event, "[role^=menuitem]");
        }}
      >
        {children}
      </div>
    </div>
  );
}

interface MenuItemProps {
  readonly children: ReactNode;
  readonly icon?: IconName;
  readonly selected?: boolean;
  readonly onSelect?: () => void;
  readonly type?: "button" | "submit";
}

const closeMenu = (event: MouseEvent<HTMLButtonElement>): void => {
  event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
};

export function MenuItem({ children, icon, selected, onSelect, type = "button" }: MenuItemProps) {
  return (
    <button
      type={type}
      role={selected === undefined ? "menuitem" : "menuitemradio"}
      aria-checked={selected}
      className={cx(styles["item"], selected === true && styles["selected"], textStyle("body-medium"))}
      onClick={(event) => {
        onSelect?.();
        closeMenu(event);
      }}
    >
      {icon !== undefined && <Icon name={icon} tone="line" />}
      <span className={styles["label"]}>{children}</span>
      {selected === true && <Icon name="line-check" tone="accent" />}
    </button>
  );
}
