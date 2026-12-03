"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button, Text } from "../../design-system";
import { resetMockData } from "../../server/actions/mock-dev";
import styles from "./MockDevTools.module.css";

export function MockDevTools() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <aside aria-label="Mock dev tools" className={styles["bar"]}>
      <Text as="span" variant="ui-caption-medium" tone="muted">
        Mock data
      </Text>
      <Button
        size="compact"
        variant="secondary"
        disabled={pending}
        onClick={() => {
          start(async () => {
            await resetMockData({});
            router.refresh();
          });
        }}
      >
        Reset seed
      </Button>
    </aside>
  );
}
