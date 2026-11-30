import { Text } from "../../design-system";
import { ActiveProjects } from "./ActiveProjects";
import styles from "./analytics.module.css";
import { DivisionSplit } from "./DivisionSplit";
import { ExportMenu } from "./ExportMenu";
import { periodCopy, rangeLabel } from "./format";
import { KpiRow } from "./KpiRow";
import type { AnalyticsData, PeriodRange } from "./model";
import { PeriodSwitch } from "./PeriodSwitch";
import { PointsTrend } from "./PointsTrend";
import { TaskStatus } from "./TaskStatus";
import { TopPerformers } from "./TopPerformers";
import { TopVolunteers } from "./TopVolunteers";

interface AnalyticsViewProps {
  readonly range: PeriodRange;
  readonly data: AnalyticsData;
}

export function AnalyticsView({ range, data }: AnalyticsViewProps) {
  const { period } = range;
  return (
    <div className={styles["page"]}>
      <header className={styles["header"]}>
        <div className={styles["titles"]}>
          <Text as="h1" variant="ui-title" tone="primary">
            Analytics
          </Text>
          <Text variant="ui-caption-medium" tone="muted">
            {`${periodCopy[period].current}, ${rangeLabel(range.startsOn, range.endsOn)}`}
          </Text>
        </div>
        <div className={styles["actions"]}>
          <PeriodSwitch period={period} />
          <ExportMenu period={period} enabled={false} />
        </div>
      </header>
      <KpiRow period={period} load={data.kpis} />
      <div className={styles["trend-row"]}>
        <PointsTrend period={period} load={data.pointsTrend} />
        <TopVolunteers period={period} load={data.topVolunteers} />
      </div>
      <div className={styles["breakdown-row"]}>
        <DivisionSplit period={period} load={data.divisions} />
        <TaskStatus period={period} load={data.taskStatus} />
        <ActiveProjects period={period} load={data.activeProjects} />
      </div>
      <TopPerformers period={period} load={data.topPerformers} />
    </div>
  );
}
