import type { Route } from "next";
import Link from "next/link";
import { Icon, Text, type IconName } from "../design-system";
import styles from "./NavItem.module.css";

export interface NavEntry {
  readonly label: string;
  readonly href: Route;
  readonly icon: IconName;
}

interface NavItemProps {
  readonly entry: NavEntry;
  readonly active: boolean;
}

export function NavItem({ entry, active }: NavItemProps) {
  return (
    <Link href={entry.href} aria-current={active ? "page" : undefined} className={styles["item"]}>
      <Icon name={entry.icon} className={styles["icon"]} />
      <Text as="span" variant="body-large">
        {entry.label}
      </Text>
    </Link>
  );
}
