import type { NavEntry } from "./NavItem";

const covers = (href: string, pathname: string): boolean =>
  pathname === href || pathname.startsWith(href.endsWith("/") ? href : `${href}/`);

export function activeEntry(entries: readonly NavEntry[], pathname: string): NavEntry | undefined {
  return entries
    .filter((entry) => covers(entry.href, pathname))
    .reduce<NavEntry | undefined>(
      (best, entry) => (best === undefined || entry.href.length > best.href.length ? entry : best),
      undefined,
    );
}
