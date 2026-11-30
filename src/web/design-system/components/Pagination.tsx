"use client";

import { cx } from "./cx";
import { IconButton } from "./IconButton";
import styles from "./Pagination.module.css";
import { textStyle } from "./Text";

interface PaginationProps {
  readonly page: number;
  readonly pageCount: number;
  readonly onPageChange: (page: number) => void;
}

const windowSize = 5;

const visiblePages = (page: number, pageCount: number): number[] => {
  const start = Math.max(1, Math.min(page - Math.floor(windowSize / 2), pageCount - windowSize + 1));
  return Array.from({ length: Math.min(windowSize, pageCount) }, (_, index) => start + index);
};

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  return (
    <nav aria-label="Pagination" className={styles["pages"]}>
      <IconButton
        icon="line-chevron-left"
        label="Previous page"
        disabled={page <= 1}
        onClick={() => {
          onPageChange(page - 1);
        }}
      />
      {visiblePages(page, pageCount).map((item) => (
        <button
          key={item}
          type="button"
          aria-current={item === page ? "page" : undefined}
          className={cx(styles["page"], item === page && styles["active"], textStyle("ui-body-medium"))}
          onClick={() => {
            onPageChange(item);
          }}
        >
          {item}
        </button>
      ))}
      <IconButton
        icon="line-chevron-right"
        label="Next page"
        disabled={page >= pageCount}
        onClick={() => {
          onPageChange(page + 1);
        }}
      />
    </nav>
  );
}
