"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button, Icon, IconButton, Text } from "../../../design-system";
import type { OpenTabEntry } from "../../../shell";
import { closeWorkspaceTab } from "../../../server/actions/workspace";
import { parseTabId } from "./controlRoute";
import styles from "./EditSessionsClient.module.css";
import type { ControlKind } from "./controlRoute";
import { discardHref } from "./controlRoute";

interface EditSessionsClientProps {
  readonly tabs: readonly OpenTabEntry[];
  readonly activeTabId: string;
  readonly title: string;
  readonly kind: ControlKind;
  readonly children: ReactNode;
}

export function EditSessionsClient({ tabs, activeTabId, title, kind, children }: EditSessionsClientProps) {
  const router = useRouter();
  const [minimized, setMinimized] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    document.body.dataset["editSessionActive"] = "true";
    const legacyDock = document.querySelector('main > nav[aria-label="Open tabs"]');
    const previousDisplay = legacyDock instanceof HTMLElement ? legacyDock.style.display : "";
    if (legacyDock instanceof HTMLElement) {
      legacyDock.style.display = "none";
    }
    return () => {
      delete document.body.dataset["editSessionActive"];
      if (legacyDock instanceof HTMLElement) {
        legacyDock.style.display = previousDisplay;
      }
    };
  }, []);

  const closeTab = (id: string) => {
    const ref = parseTabId(id);
    if (ref === null) return;
    setPending(true);
    void closeWorkspaceTab(ref).then(() => {
      setPending(false);
      if (id === activeTabId) {
        router.push(discardHref(kind));
      }
      router.refresh();
    });
  };

  const discard = () => {
    router.push(discardHref(kind));
  };

  const save = () => {
    router.refresh();
  };

  return (
    <div className={styles["root"]}>
      {!minimized && (
        <section
          role="region"
          aria-label={title}
          className={styles["panel"]}
          data-expanded={expanded ? "true" : "false"}
        >
          <header className={styles["titlebar"]}>
            <Text as="h2" variant="heading-h3" tone="primary">
              {title}
            </Text>
            <div className={styles["window-actions"]}>
              <IconButton
                icon="line-minus"
                label="Minimize"
                onClick={() => {
                  setMinimized(true);
                }}
              />
              <IconButton
                icon="view"
                label={expanded ? "Restore" : "Expand"}
                onClick={() => {
                  setExpanded((current) => !current);
                }}
              />
              <IconButton
                icon="line-x"
                label="Close"
                onClick={() => {
                  closeTab(activeTabId);
                }}
                disabled={pending}
              />
            </div>
          </header>
          <div className={styles["body"]}>{children}</div>
        </section>
      )}

      <footer className={styles["footer"]}>
        <MinimizedBar
          minimized={minimized}
          onRestore={() => {
            setMinimized(false);
          }}
          title={title}
        />
        <div className={styles["footer-actions"]}>
          <Button variant="danger" size="compact" disabled={pending} onClick={discard}>
            Discard
          </Button>
          <Button size="compact" disabled={pending} onClick={save}>
            Save
          </Button>
        </div>
        <nav aria-label="Open tabs" className={styles["tabs"]}>
          {tabs.map((tab) => {
            const active = tab.id === activeTabId;
            return (
              <div key={tab.id} className={styles["tab"]} data-active={active ? "true" : "false"}>
                <Link
                  href={tab.href}
                  className={styles["tab-link"]}
                  aria-current={active ? "page" : undefined}
                >
                  <Text as="span" variant="body-large" tone={active ? "primary" : "secondary"}>
                    {tab.label}
                  </Text>
                </Link>
                <button
                  type="button"
                  aria-label={`Close ${tab.label}`}
                  className={styles["tab-close"]}
                  disabled={pending}
                  onClick={() => {
                    closeTab(tab.id);
                  }}
                >
                  <Icon name="close" tone="subtle" />
                </button>
              </div>
            );
          })}
        </nav>
      </footer>
    </div>
  );
}

function MinimizedBar({
  minimized,
  onRestore,
  title,
}: {
  readonly minimized: boolean;
  readonly onRestore: () => void;
  readonly title: string;
}) {
  if (!minimized) return null;
  return (
    <button type="button" className={styles["minimized"]} onClick={onRestore}>
      <Text as="span" variant="ui-body-medium" tone="primary">
        {title}
      </Text>
      <Text as="span" variant="ui-caption" tone="subtle">
        Minimized — click to restore
      </Text>
    </button>
  );
}
