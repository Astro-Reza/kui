import { AnalyticsView } from "./AnalyticsView";
import type { Period } from "./model";
import { loadAnalytics, loadingData } from "./queries";
import { serverSource } from "./source";

export async function AnalyticsPage({ period }: { readonly period: Period }) {
  return <AnalyticsView period={period} data={await loadAnalytics(serverSource, period)} />;
}

export function AnalyticsLoading({ period }: { readonly period: Period }) {
  return <AnalyticsView period={period} data={loadingData} />;
}
