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

export const isPeriod = (value: string): value is Period => periods.some((period) => period === value);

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

export const countDelta = ({ current, previous }: Comparison): string => signed(current - previous, 0);

export const relativeDelta = ({ current, previous }: Comparison): string =>
  previous === 0 ? signed(current, 0) : `${signed(((current - previous) / previous) * 100, 0)}%`;

export const decimalDelta = ({ current, previous }: Comparison): string => signed(current - previous, 1);

export const pointsDelta = (current: number, previous: number): string =>
  `${signed(Math.round(current * 100) - Math.round(previous * 100), 0)} pts`;

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const parts = (isoDate: string): { readonly day: number; readonly month: string; readonly year: string } => {
  const [year = "", month = "", day = ""] = isoDate.split("-");
  return { day: Number(day), month: months[Number(month) - 1] ?? "", year };
};

export const shortDate = (isoDate: string): string => {
  const { day, month } = parts(isoDate);
  return `${String(day)} ${month}`;
};

export const longDate = (isoDate: string): string => `${shortDate(isoDate)} ${parts(isoDate).year}`;

export const rangeLabel = (startsOn: string, endsOn: string): string =>
  `${shortDate(startsOn)} – ${longDate(endsOn)}`;
