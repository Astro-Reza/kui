interface Linked {
  readonly href: string;
}

const covers = (href: string, pathname: string): boolean =>
  pathname === href || (href !== "/" && pathname.startsWith(`${href.replace(/\/$/, "")}/`));

export function activeEntry<T extends Linked>(entries: readonly T[], pathname: string): T | undefined {
  return entries
    .filter((entry) => covers(entry.href, pathname))
    .reduce<T | undefined>(
      (best, entry) => (best === undefined || entry.href.length > best.href.length ? entry : best),
      undefined,
    );
}
