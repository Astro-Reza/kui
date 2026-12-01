import type { WeekPoints } from "./model";

export const plot = { width: 975, height: 240, left: 36, right: 963, top: 8, bottom: 212 } as const;

const niceSteps = [1, 2, 5, 10];

export const yTicks = (maximum: number): readonly number[] => {
  const raw = Math.max(maximum, 1) / 3;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = (niceSteps.find((candidate) => candidate * magnitude >= raw) ?? 10) * magnitude;
  return [0, step, step * 2, step * 3];
};

export const xLabelIndexes = (count: number): readonly number[] => {
  if (count === 0) {
    return [];
  }
  const step = Math.max(1, Math.ceil(count / 6));
  const last = count - 1;
  const spaced = Array.from({ length: count }, (_, index) => index).filter(
    (index) => index % step === 0 && last - index >= step,
  );
  return [...spaced, last];
};

export interface Geometry {
  readonly ticks: readonly number[];
  readonly x: (index: number) => number;
  readonly y: (value: number) => number;
}

export const geometry = (weeks: readonly WeekPoints[]): Geometry => {
  const ticks = yTicks(Math.max(0, ...weeks.flatMap((week) => [week.current ?? 0, week.previous ?? 0])));
  const top = ticks[ticks.length - 1] ?? 1;
  const span = plot.right - plot.left;
  return {
    ticks,
    x: (index) => (weeks.length < 2 ? plot.right : plot.left + (index * span) / (weeks.length - 1)),
    y: (value) => plot.bottom - (value / top) * (plot.bottom - plot.top),
  };
};

const point = (x: number, y: number): string => `${x.toFixed(1)} ${y.toFixed(1)}`;

export const linePath = (values: readonly number[], shape: Geometry): string =>
  values
    .map((value, index) => `${index === 0 ? "M" : "L"} ${point(shape.x(index), shape.y(value))}`)
    .join(" ");

export const areaPath = (values: readonly number[], shape: Geometry): string =>
  values.length === 0
    ? ""
    : `${linePath(values, shape)} L ${point(shape.x(values.length - 1), plot.bottom)} L ${point(shape.x(0), plot.bottom)} Z`;
