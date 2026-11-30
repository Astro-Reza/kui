import { LegendRow, Panel, PanelHeader, Text } from "../../design-system";
import styles from "./analytics.module.css";
import { areaPath, geometry, linePath, plot, xLabelIndexes } from "./chart";
import { decimal, decimalDelta, periodCopy, shortDate, trendOf } from "./format";
import type { PanelLoad, Period, PointsTrend as Trend } from "./model";
import { panelState } from "./panelState";

interface PointsTrendProps {
  readonly period: Period;
  readonly load: PanelLoad<Trend>;
}

const title = "Average points per volunteer, weekly";

const subtitle = (load: PanelLoad<Trend>): string => {
  if (load.status !== "ready") {
    return "Weekly average against the previous period";
  }
  const count = String(load.data.weeks.length);
  return `Last ${count} weeks compared with the previous ${count}`;
};

function Chart({ trend }: { readonly trend: Trend }) {
  const { weeks } = trend;
  const shape = geometry(weeks);
  const current = weeks.map((week) => week.current);
  const previous = weeks.map((week) => week.previous);
  const lastIndex = weeks.length - 1;
  const latest = weeks[lastIndex];
  const top = shape.ticks[shape.ticks.length - 1] ?? 0;
  const labels = xLabelIndexes(weeks.length);
  const summary =
    latest === undefined
      ? title
      : `${title}, ${String(weeks.length)} weeks. Week of ${shortDate(latest.weekOf)}: ${decimal(latest.current)} points.`;
  return (
    <svg
      role="img"
      aria-label={summary}
      viewBox={`0 0 ${String(plot.width)} ${String(plot.height)}`}
      className={styles["chart"]}
    >
      {shape.ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={plot.left}
            x2={plot.right}
            y1={shape.y(tick)}
            y2={shape.y(tick)}
            className={styles["grid-line"]}
          />
          <text x={0} y={shape.y(tick)} dominantBaseline="middle" className={styles["axis"]}>
            {tick}
          </text>
        </g>
      ))}
      {labels.map((index) => {
        const week = weeks[index];
        if (week === undefined) {
          return null;
        }
        const anchor = index === 0 ? "start" : index === lastIndex ? "end" : "middle";
        return (
          <text
            key={week.weekOf}
            x={shape.x(index)}
            y={plot.height}
            textAnchor={anchor}
            dominantBaseline="text-after-edge"
            className={styles["axis"]}
          >
            {shortDate(week.weekOf)}
          </text>
        );
      })}
      <path d={areaPath(current, shape)} className={styles["area"]} />
      <path d={linePath(previous, shape)} className={styles["line-previous"]} />
      <path d={linePath(current, shape)} className={styles["line-current"]} />
      {latest !== undefined && top > 0 && (
        <>
          <circle cx={shape.x(lastIndex)} cy={shape.y(latest.current)} r={5} className={styles["marker"]} />
          <foreignObject
            x={shape.x(lastIndex) - 150}
            y={Math.min(shape.y(latest.current) + 16, plot.bottom - 68)}
            width={150}
            height={68}
          >
            <div className={styles["callout"]}>
              <Text variant="ui-body-medium" tone="primary">
                {`${decimal(latest.current)} pts`}
              </Text>
              <Text variant="ui-caption" tone="subtle">
                {`Week of ${shortDate(latest.weekOf)}`}
              </Text>
            </div>
          </foreignObject>
        </>
      )}
    </svg>
  );
}

export function PointsTrend({ period, load }: PointsTrendProps) {
  const state = panelState({
    period,
    load,
    layout: "chart",
    errorTitle: "Couldn't load this chart",
    empty: (trend) =>
      trend.weeks.every((week) => week.current === 0)
        ? {
            title: "No confirmed points in this period",
            body: "Points count once an admin confirms them. Try a longer period.",
          }
        : null,
  });
  const copy = periodCopy[period];
  return (
    <Panel label={title} state={state} header={<PanelHeader title={title} subtitle={subtitle(load)} />}>
      {load.status === "ready" && (
        <div className={styles["trend"]}>
          <div className={styles["key-figure"]}>
            <Text variant="ui-display" tone="primary">
              {decimal(load.data.average.current)}
            </Text>
            <div className={styles["key-context"]}>
              <Text
                variant="ui-caption-medium"
                tone={
                  trendOf(
                    Number(decimal(load.data.average.current)) - Number(decimal(load.data.average.previous)),
                  ) === "down"
                    ? "danger"
                    : "success"
                }
              >
                {`${decimalDelta(load.data.average)} vs previous ${String(load.data.weeks.length)} weeks`}
              </Text>
              <Text variant="ui-body" tone="subtle">
                points per volunteer per week
              </Text>
            </div>
            <div className={styles["legend"]}>
              <LegendRow
                swatch="accent"
                label={copy.current}
                value={decimal(load.data.average.current)}
                share=""
              />
              <LegendRow
                swatch="muted"
                label="Previous"
                value={decimal(load.data.average.previous)}
                share=""
              />
            </div>
          </div>
          <Chart trend={load.data} />
        </div>
      )}
    </Panel>
  );
}
