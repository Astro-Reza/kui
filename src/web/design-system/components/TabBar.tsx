"use client";

import type { Route } from "next";
import Link from "next/link";
import { moveFocusWithArrows } from "./arrowFocus";
import { cx } from "./cx";
import styles from "./TabBar.module.css";
import { textStyle } from "./Text";

export interface TabItem {
  readonly id: string;
  readonly label: string;
  readonly href?: Route;
}

interface TabBarProps {
  readonly label: string;
  readonly items: readonly TabItem[];
  readonly active: string;
  readonly onSelect?: (id: string) => void;
}

export function TabBar({ label, items, active, onSelect }: TabBarProps) {
  return (
    <nav
      aria-label={label}
      className={styles["bar"]}
      onKeyDown={(event) => {
        moveFocusWithArrows(event, "[data-tab]");
      }}
    >
      {items.map((item) => {
        const className = cx(styles["tab"], item.id === active && styles["active"], textStyle("heading-h3"));
        const current = item.id === active ? "page" : undefined;
        return item.href === undefined ? (
          <button
            key={item.id}
            type="button"
            data-tab=""
            aria-current={current}
            className={className}
            onClick={() => onSelect?.(item.id)}
          >
            {item.label}
          </button>
        ) : (
          <Link key={item.id} href={item.href} data-tab="" aria-current={current} className={className}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
