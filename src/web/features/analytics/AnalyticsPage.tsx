import { AnalyticsView } from "./AnalyticsView";
import type { AnalyticsSource, Period } from "./model";
import { loadAnalytics, loadingData } from "./queries";

interface AnalyticsPageProps {
  readonly source: AnalyticsSource;
  readonly period: Period;
}

export async function AnalyticsPage({ source, period }: AnalyticsPageProps) {
  const { range, data } = await loadAnalytics(source, period);
  return <AnalyticsView range={range} data={data} />;
}

export function AnalyticsLoading({ source, period }: AnalyticsPageProps) {
  return <AnalyticsView range={source.range(period)} data={loadingData} />;
}
