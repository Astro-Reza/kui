import { Button, type PanelState, type SkeletonLayout } from "../../design-system";
import type { PanelLoad, Period } from "./model";

interface Empty {
  readonly title: string;
  readonly body: string;
}

interface PanelCopy<T> {
  readonly period: Period;
  readonly load: PanelLoad<T>;
  readonly layout: SkeletonLayout;
  readonly count?: number;
  readonly errorTitle: string;
  readonly empty?: (data: T) => Empty | null;
}

export function ReloadPanel({ period }: { readonly period: Period }) {
  return (
    <form method="get">
      <input type="hidden" name="period" value={period} />
      <Button type="submit" variant="secondary" size="compact">
        Try again
      </Button>
    </form>
  );
}

export const panelState = <T,>({
  period,
  load,
  layout,
  count,
  errorTitle,
  empty,
}: PanelCopy<T>): PanelState => {
  switch (load.status) {
    case "loading":
      return count === undefined ? { kind: "loading", layout } : { kind: "loading", layout, count };
    case "error":
      return {
        kind: "error",
        title: errorTitle,
        body: "Something went wrong while loading. Your data is safe. Try again.",
        action: <ReloadPanel period={period} />,
      };
    case "ready": {
      const emptiness = empty?.(load.data) ?? null;
      return emptiness === null ? { kind: "content" } : { kind: "empty", icon: "analytics", ...emptiness };
    }
  }
};
