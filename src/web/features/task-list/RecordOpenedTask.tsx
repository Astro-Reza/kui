"use client";

import { useEffect } from "react";
import { recordView } from "../../server/actions/workspace";

interface RecordOpenedTaskProps {
  readonly taskId: string;
}

export function RecordOpenedTask({ taskId }: RecordOpenedTaskProps) {
  useEffect(() => {
    void recordView({ kind: "task", refId: taskId });
  }, [taskId]);
  return null;
}
