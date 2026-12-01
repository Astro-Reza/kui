import { Suspense } from "react";
import { AnalyticsLoading, AnalyticsPage, parsePeriod } from "../../../features/analytics";

export const metadata = {
  title: "Analytics · KUI Volunteer Tracker",
};

interface PageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Page({ searchParams }: PageProps) {
  const period = parsePeriod((await searchParams)["period"]);
  return (
    <Suspense key={period} fallback={<AnalyticsLoading period={period} />}>
      <AnalyticsPage period={period} />
    </Suspense>
  );
}
