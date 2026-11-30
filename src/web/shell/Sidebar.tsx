import type { ReactNode } from "react";
import { NavItem, type NavEntry } from "./NavItem";
import styles from "./Sidebar.module.css";
import { UserProfile } from "./UserProfile";

interface SidebarProps {
  readonly entries: readonly NavEntry[];
  readonly activeHref: string;
  readonly search?: ReactNode;
  readonly user: { readonly name: string; readonly role: string };
  readonly userAction?: ReactNode;
}

export function Sidebar({ entries, activeHref, search, user, userAction }: SidebarProps) {
  return (
    <aside className={styles["sidebar"]}>
      <div className={styles["top"]}>
        {search}
        <nav aria-label="Main" className={styles["nav"]}>
          {entries.map((entry) => (
            <NavItem key={entry.href} entry={entry} active={entry.href === activeHref} />
          ))}
        </nav>
      </div>
      <UserProfile name={user.name} role={user.role} action={userAction} />
    </aside>
  );
}
