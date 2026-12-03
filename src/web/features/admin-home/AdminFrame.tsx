import type { ReactNode } from "react";
import { ErrorState, type Division } from "../../design-system";
import { AppHeader, AppShell, Sidebar } from "../../shell";
import { longDate } from "./model";
import { loadShell } from "./queries";

const divisionTag = { media_design: "media", administration: "admin" } as const satisfies Record<
  string,
  Division
>;

const weekday = (date: string): string =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

export async function AdminFrame({
  children,
  dock,
  accountMenu = null,
}: {
  readonly children: ReactNode;
  readonly dock?: ReactNode;
  readonly accountMenu?: ReactNode;
}) {
  const shell = await loadShell();
  if (!shell.ok) {
    return (
      <main>
        <ErrorState
          title="Couldn't load your account"
          body="Sign in again or reload the page. Your data is safe."
        />
      </main>
    );
  }
  const { name, username, division, today } = shell.value;
  const tag = division === null ? undefined : divisionTag[division];
  return (
    <AppShell
      dock={dock}
      header={
        <AppHeader
          title="International Office Volunteer Team KPI Dashboard"
          date={`${weekday(today)}, ${longDate(today)}`}
          account={{ name, role: "Admin", username, division: tag }}
          accountMenu={accountMenu}
        />
      }
      sidebar={<Sidebar user={{ name, role: "Admin" }} />}
    >
      {children}
    </AppShell>
  );
}
