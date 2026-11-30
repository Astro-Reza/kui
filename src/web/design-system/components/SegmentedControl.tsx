"use client";

import type { ChangeEvent } from "react";
import a11y from "./a11y.module.css";
import { cx } from "./cx";
import styles from "./SegmentedControl.module.css";
import { textStyle } from "./Text";

export interface Segment {
  readonly value: string;
  readonly label: string;
  readonly count?: number;
}

interface SegmentedControlProps {
  readonly label: string;
  readonly name: string;
  readonly segments: readonly Segment[];
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onChange?: (value: string) => void;
}

export function SegmentedControl({
  label,
  name,
  segments,
  value,
  defaultValue,
  onChange,
}: SegmentedControlProps) {
  const handle = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.currentTarget.value);
  };
  return (
    <div role="radiogroup" aria-label={label} className={styles["control"]}>
      {segments.map((segment) => (
        <label key={segment.value} className={styles["segment"]}>
          <input
            type="radio"
            name={name}
            value={segment.value}
            className={a11y["visually-hidden"]}
            {...(value === undefined
              ? { defaultChecked: segment.value === defaultValue }
              : { checked: segment.value === value })}
            onChange={handle}
          />
          <span className={cx(styles["label"], textStyle("ui-body-medium"))}>{segment.label}</span>
          {segment.count !== undefined && (
            <span className={cx(styles["count"], textStyle("ui-caption"))}>{segment.count}</span>
          )}
        </label>
      ))}
    </div>
  );
}
