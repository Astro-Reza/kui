import type { ReactNode } from "react";
import { adminNav } from "./adminNav";
import type { NavEntry } from "./NavItem";
import styles from "./Sidebar.module.css";
import { SidebarNav } from "./SidebarNav";
import { UserProfile } from "./UserProfile";

interface SidebarProps {
  readonly entries?: readonly NavEntry[];
  readonly search?: ReactNode;
  readonly user: { readonly name: string; readonly role: string };
  readonly userAction?: ReactNode;
}

export function Sidebar({ entries = adminNav, search, user, userAction }: SidebarProps) {
  return (
    <aside className={styles["sidebar"]}>
      <div className={styles["top"]}>
        {search}
        <SidebarNav entries={entries} />
      </div>
      <UserProfile name={user.name} role={user.role} action={userAction} />
    </aside>
  );
}
