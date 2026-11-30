import {
  activeProjects,
  analyticsKpis,
  analyticsPeriod,
  divisionShares,
  tasksByStatus,
  topVolunteers,
  weeklyPoints,
} from "@kui/core/admin";
import type { PeriodKind } from "@kui/core/shared";
import { adminRead } from "./read";

export const loadAnalyticsKpis = (kind: PeriodKind) =>
  adminRead(({ snapshot, today }) => analyticsKpis(snapshot, analyticsPeriod(kind, today)));

export const loadWeeklyPoints = (kind: PeriodKind) =>
  adminRead(({ snapshot, today }) => weeklyPoints(snapshot, analyticsPeriod(kind, today)));

export const loadTopVolunteers = (kind: PeriodKind) =>
  adminRead(({ snapshot, today }) => topVolunteers(snapshot, analyticsPeriod(kind, today)));

export const loadDivisionShares = (kind: PeriodKind) =>
  adminRead(({ snapshot, today }) => divisionShares(snapshot, analyticsPeriod(kind, today)));

export const loadTasksByStatus = () => adminRead(({ snapshot }) => tasksByStatus(snapshot));

export const loadActiveProjects = () => adminRead(({ snapshot }) => activeProjects(snapshot));
