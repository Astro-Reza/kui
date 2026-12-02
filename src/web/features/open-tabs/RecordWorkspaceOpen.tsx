"use client";

import { useEffect } from "react";
import { recordView } from "../../server/actions/workspace";

interface RecordWorkspaceOpenProps {
  readonly kind: "task" | "project";
  readonly refId: string;
}

export function RecordWorkspaceOpen({ kind, refId }: RecordWorkspaceOpenProps) {
  useEffect(() => {
    void recordView({ kind, refId });
  }, [kind, refId]);
  return null;
}
