"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Select, Text } from "../../design-system";
import { resetMockData, setMockViewer } from "../../server/actions/mock-dev";
import styles from "./MockDevTools.module.css";

interface MockUser {
  readonly id: string;
  readonly label: string;
}

interface MockDevToolsProps {
  readonly users: readonly MockUser[];
  readonly activeId: string;
}

export function MockDevTools({ users, activeId }: MockDevToolsProps) {
  const router = useRouter();
  const [viewer, setViewer] = useState(activeId);
  const [pending, start] = useTransition();
  return (
    <aside aria-label="Mock dev tools" className={styles["bar"]}>
      <Text as="span" variant="ui-caption-medium" tone="muted">
        Mock data
      </Text>
      <Select
        label="Viewer"
        layout="inline"
        value={viewer}
        onChange={(event) => {
          const value = event.currentTarget.value;
          setViewer(value);
          start(async () => {
            await setMockViewer({ id: value });
            router.refresh();
          });
        }}
        options={users.map((user) => ({ value: user.id, label: user.label }))}
      />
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
