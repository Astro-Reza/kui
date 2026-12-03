import type { ReactNode } from "react";
import type { OpenTabEntry } from "../../../shell";
import { EditSessionsClient } from "./EditSessionsClient";
import type { ControlKind } from "./controlRoute";

interface EditSessionsChromeProps {
  readonly tabs: readonly OpenTabEntry[];
  readonly activeTabId: string;
  readonly title: string;
  readonly kind: ControlKind;
  readonly children: ReactNode;
}

export function EditSessionsChrome(props: EditSessionsChromeProps) {
  return <EditSessionsClient {...props} />;
}
