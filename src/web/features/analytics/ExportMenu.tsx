"use client";

import { Button, Menu, MenuItem } from "../../design-system";
import type { ExportFormat, Period } from "./model";

const formats: readonly { readonly format: ExportFormat; readonly label: string }[] = [
  { format: "csv", label: "CSV" },
  { format: "xlsx", label: "XLSX" },
  { format: "pdf", label: "PDF" },
];

export const exportHref = (format: ExportFormat, period: Period): string =>
  `/analytics/export?${new URLSearchParams({ format, period }).toString()}`;

const menuId = "analytics-export";

interface ExportMenuProps {
  readonly period: Period;
  readonly enabled: boolean;
}

export function ExportMenu({ period, enabled }: ExportMenuProps) {
  return (
    <>
      <Button
        variant="secondary"
        size="compact"
        icon="line-download"
        popoverTarget={menuId}
        disabled={!enabled}
      >
        Export report
      </Button>
      <Menu id={menuId} label="Export report">
        {formats.map(({ format, label }) => (
          <MenuItem
            key={format}
            icon="line-download"
            onSelect={() => {
              window.location.assign(exportHref(format, period));
            }}
          >
            {label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
