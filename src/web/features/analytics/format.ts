import type { Comparison, Period } from "./model";

export type Trend = "up" | "down" | "flat";

interface PeriodCopy {
  readonly segment: string;
  readonly current: string;
  readonly comparison: string;
}

export const periodCopy: Readonly<Record<Period, PeriodCopy>> = {
  "4w": { segment: "4 weeks", current: "Last 4 weeks", comparison: "vs previous 4 weeks" },
  quarter: { segment: "Quarter", current: "This quarter", comparison: "vs last quarter" },
  year: { segment: "Year", current: "This year", comparison: "vs last year" },
};

export const periods: readonly Period[] = ["4w", "quarter", "year"];

const isPeriod = (value: string): value is Period => periods.some((period) => period === value);

export const parsePeriod = (value: string | readonly string[] | undefined): Period =>
  typeof value === "string" && isPeriod(value) ? value : "quarter";

const minus = "−";

const signed = (value: number, digits: number): string => {
  const magnitude = Math.abs(value).toFixed(digits);
  if (Number(magnitude) === 0) {
    return `±${magnitude}`;
  }
  return value > 0 ? `+${magnitude}` : `${minus}${magnitude}`;
};

export const trendOf = (difference: number): Trend => {
  if (difference > 0) {
    return "up";
  }
  return difference < 0 ? "down" : "flat";
};

export const decimal = (value: number): string => value.toFixed(1);

export const percent = (ratio: number): string => `${String(Math.round(ratio * 100))}%`;

const dash = "\u2014";

export type FigureKind = "count" | "relative" | "decimal" | "ratio";

export interface Figure {
  readonly value: string;
  readonly delta: string;
  readonly trend: Trend;
}

const shown = (value: number, kind: FigureKind): string => {
  switch (kind) {
    case "count":
    case "relative":
      return String(value);
    case "decimal":
      return decimal(value);
    case "ratio":
      return percent(value);
  }
};

const change = (current: number, previous: number, kind: FigureKind): Omit<Figure, "value"> => {
  switch (kind) {
    case "count":
      return { delta: signed(current - previous, 0), trend: trendOf(current - previous) };
    case "relative":
      return {
        delta: previous === 0 ? signed(current, 0) : `${signed(((current - previous) / previous) * 100, 0)}%`,
        trend: trendOf(current - previous),
      };
    case "decimal": {
      const difference = Number(decimal(current)) - Number(decimal(previous));
      return { delta: signed(difference, 1), trend: trendOf(difference) };
    }
    case "ratio": {
      const difference = Math.round(current * 100) - Math.round(previous * 100);
      return { delta: `${signed(difference, 0)} pts`, trend: trendOf(difference) };
    }
  }
};

export const figure = ({ current, previous }: Comparison, kind: FigureKind): Figure => ({
  value: current === null ? dash : shown(current, kind),
  ...(current === null || previous === null
    ? { delta: dash, trend: "flat" }
    : change(current, previous, kind)),
});

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const parts = (isoDate: string): { readonly day: number; readonly month: string; readonly year: string } => {
  const [year = "", month = "", day = ""] = isoDate.split("-");
  return { day: Number(day), month: months[Number(month) - 1] ?? "", year };
};

export const shortDate = (isoDate: string): string => {
  const { day, month } = parts(isoDate);
  return `${String(day)} ${month}`;
};

const longDate = (isoDate: string): string => `${shortDate(isoDate)} ${parts(isoDate).year}`;

export const rangeLabel = (startsOn: string, endsOn: string): string =>
  `${shortDate(startsOn)} – ${longDate(endsOn)}`;
