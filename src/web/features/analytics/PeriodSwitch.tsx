"use client";

import { useRef } from "react";
import { SegmentedControl } from "../../design-system";
import { periodCopy, periods } from "./format";
import type { Period } from "./model";

const segments = periods.map((period) => ({ value: period, label: periodCopy[period].segment }));

export function PeriodSwitch({ period }: { readonly period: Period }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} method="get">
      <SegmentedControl
        key={period}
        label="Period"
        name="period"
        segments={segments}
        defaultValue={period}
        onChange={() => {
          form.current?.requestSubmit();
        }}
      />
    </form>
  );
}
