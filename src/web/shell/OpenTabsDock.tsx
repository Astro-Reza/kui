"use client";

import type { Route } from "next";
import Link from "next/link";
import { Icon, Text } from "../design-system";
import styles from "./OpenTabsDock.module.css";

export interface OpenTabEntry {
  readonly id: string;
  readonly label: string;
  readonly href: Route;
}

interface OpenTabsDockProps {
  readonly tabs: readonly OpenTabEntry[];
  readonly onClose: (id: string) => void;
}

export function OpenTabsDock({ tabs, onClose }: OpenTabsDockProps) {
  if (tabs.length === 0) return null;
  return (
    <nav aria-label="Open tabs" className={styles["dock"]}>
      {tabs.map((tab) => (
        <div key={tab.id} className={styles["tab"]}>
          <Link href={tab.href} className={styles["link"]}>
            <Text as="span" variant="body-large" tone="primary">
              {tab.label}
            </Text>
          </Link>
          <button
            type="button"
            aria-label={`Close ${tab.label}`}
            className={styles["close"]}
            onClick={() => {
              onClose(tab.id);
            }}
          >
            <Icon name="close" tone="subtle" />
          </button>
        </div>
      ))}
    </nav>
  );
}
