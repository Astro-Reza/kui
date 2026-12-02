import type { ReactNode } from "react";
import styles from "./AppShell.module.css";

interface AppShellProps {
  readonly header: ReactNode;
  readonly sidebar: ReactNode;
  readonly dock?: ReactNode;
  readonly padding?: "default" | "wide";
  readonly children: ReactNode;
}

export function AppShell({ header, sidebar, dock, padding = "default", children }: AppShellProps) {
  return (
    <div className={styles["shell"]} data-shell="app-shell">
      {header}
      <div className={styles["body"]}>
        {sidebar}
        <main className={styles[padding]}>
          <div className={styles["content"]}>{children}</div>
          {dock}
        </main>
      </div>
    </div>
  );
}
