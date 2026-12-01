"use client";

import type { ReactNode } from "react";
import { Checkbox } from "./Checkbox";
import { cx } from "./cx";
import styles from "./DataTable.module.css";
import { Icon } from "./Icon";
import { textStyle } from "./Text";

export type ColumnWidth =
  "volunteer" | "points" | "division" | "role" | "date" | "count" | "actions" | "fill";

export interface DataColumn {
  readonly key: string;
  readonly header: string;
  readonly width?: ColumnWidth;
  readonly align?: "start" | "end";
  readonly sort?: "none" | "ascending" | "descending";
  readonly onSort?: () => void;
}

export interface DataRow {
  readonly id: string;
  readonly label: string;
  readonly cells: Readonly<Record<string, ReactNode>>;
}

export interface TableSelection {
  readonly selected: ReadonlySet<string>;
  readonly onToggle: (id: string) => void;
  readonly onToggleAll: () => void;
}

interface DataTableProps {
  readonly caption: string;
  readonly columns: readonly DataColumn[];
  readonly rows: readonly DataRow[];
  readonly selection?: TableSelection;
  readonly footer?: ReactNode;
}

const headerCell = (column: DataColumn): ReactNode => {
  if (column.onSort === undefined) return column.header;
  return (
    <button
      type="button"
      className={cx(styles["sort"], textStyle("ui-caption-medium"))}
      onClick={column.onSort}
    >
      {column.header}
      <Icon name="line-arrow-up-down" size="sort" tone="line" />
    </button>
  );
};

export function DataTable({ caption, columns, rows, selection, footer }: DataTableProps) {
  const selectedCount =
    selection === undefined ? 0 : rows.filter((row) => selection.selected.has(row.id)).length;
  return (
    <div className={styles["wrapper"]} role="region" aria-label={`${caption} table`} tabIndex={0}>
      <table className={styles["table"]}>
        <caption className={styles["caption"]}>{caption}</caption>
        <colgroup>
          {selection !== undefined && <col className={styles["col-select"]} />}
          {columns.map((column) => (
            <col key={column.key} className={styles[`col-${column.width ?? "fill"}`]} />
          ))}
        </colgroup>
        <thead>
          <tr className={styles["head"]}>
            {selection !== undefined && (
              <th scope="col" className={styles["cell"]}>
                <Checkbox
                  label="Select all rows"
                  hideLabel
                  checked={rows.length > 0 && selectedCount === rows.length}
                  indeterminate={selectedCount > 0 && selectedCount < rows.length}
                  onChange={selection.onToggleAll}
                />
              </th>
            )}
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                aria-sort={column.sort === undefined || column.sort === "none" ? undefined : column.sort}
                className={cx(
                  styles["cell"],
                  styles["header"],
                  column.align === "end" && styles["end"],
                  textStyle("ui-caption-medium"),
                )}
              >
                {headerCell(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const selected = selection?.selected.has(row.id) === true;
            return (
              <tr
                key={row.id}
                aria-selected={selection === undefined ? undefined : selected}
                className={cx(styles["row"], selected && styles["selected"])}
              >
                {selection !== undefined && (
                  <td className={styles["cell"]}>
                    <Checkbox
                      label={`Select ${row.label}`}
                      hideLabel
                      checked={selected}
                      onChange={() => {
                        selection.onToggle(row.id);
                      }}
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cx(
                      styles["cell"],
                      column.align === "end" && styles["end"],
                      textStyle("ui-body"),
                    )}
                  >
                    {row.cells[column.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {footer}
    </div>
  );
}
