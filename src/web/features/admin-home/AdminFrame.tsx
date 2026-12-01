import type { ReactNode } from "react";
import { ErrorState, type Division } from "../../design-system";
import { AppHeader, AppShell, Sidebar, type NavEntry } from "../../shell";
import { longDate } from "./model";
import { loadShell } from "./queries";

const nav: readonly NavEntry[] = [
  { label: "Homepage", href: "/", icon: "home" },
  { label: "Projects", href: "/projects", icon: "projects" },
];

const divisionTag = { media_design: "media", administration: "admin" } as const satisfies Record<
  string,
  Division
>;

const weekday = (date: string): string =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

export async function AdminFrame({ children }: { readonly children: ReactNode }) {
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
      header={
        <AppHeader
          title="International Office Volunteer Team KPI Dashboard"
          date={`${weekday(today)}, ${longDate(today)}`}
          account={{ name, role: "Admin", username, division: tag }}
          accountMenu={null}
        />
      }
      sidebar={<Sidebar entries={nav} user={{ name, role: "Admin" }} />}
    >
      {children}
    </AppShell>
  );
}
