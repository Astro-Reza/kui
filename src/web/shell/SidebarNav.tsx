"use client";

import { usePathname } from "next/navigation";
import { activeEntry } from "./activeEntry";
import { NavItem, type NavEntry } from "./NavItem";
import styles from "./Sidebar.module.css";

interface SidebarNavProps {
  readonly entries: readonly NavEntry[];
}

export function SidebarNav({ entries }: SidebarNavProps) {
  const active = activeEntry(entries, usePathname());
  return (
    <nav aria-label="Main" className={styles["nav"]}>
      {entries.map((entry) => (
        <NavItem key={entry.href} entry={entry} active={entry === active} />
      ))}
    </nav>
  );
}
