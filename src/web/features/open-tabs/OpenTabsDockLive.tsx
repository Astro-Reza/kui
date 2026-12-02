"use client";

import { useRouter } from "next/navigation";
import type { OpenTabEntry } from "../../shell";
import { OpenTabsDock } from "../../shell";
import { closeWorkspaceTab } from "../../server/actions/workspace";
import { parseTabId } from "./model";

interface OpenTabsDockLiveProps {
  readonly tabs: readonly OpenTabEntry[];
}

export function OpenTabsDockLive({ tabs }: OpenTabsDockLiveProps) {
  const router = useRouter();
  return (
    <OpenTabsDock
      tabs={tabs}
      onClose={(id) => {
        const ref = parseTabId(id);
        if (ref === null) return;
        void closeWorkspaceTab(ref).then(() => {
          router.refresh();
        });
      }}
    />
  );
}
