import type { ProjectSummary } from "./model";

export const seedNow = "2026-03-08T05:00:00Z";

export const seedProjects: readonly ProjectSummary[] = [
  {
    id: "batavia-camp-2026",
    title: "Batavia Camp 2026",
    type: "camp",
    startsOn: "2026-07-06",
    endsOn: "2026-07-10",
    status: "planned",
    updatedAt: "2026-03-07T14:00:00Z",
    contributors: 45,
  },
  {
    id: "sut-camp",
    title: "SUT Camp",
    type: "camp",
    startsOn: "2026-07-15",
    endsOn: "2026-07-25",
    status: "planned",
    updatedAt: "2026-03-07T14:00:00Z",
    contributors: 15,
  },
  {
    id: "tech-innovators-summit-2026",
    title: "Tech Innovators Summit 2026",
    type: "conference",
    startsOn: "2026-08-01",
    endsOn: "2026-08-03",
    status: "in_progress",
    updatedAt: "2026-03-07T19:00:00Z",
    contributors: 30,
  },
  {
    id: "global-health-forum-2026",
    title: "Global Health Forum 2026",
    type: "event",
    startsOn: "2026-08-10",
    endsOn: "2026-08-12",
    status: "in_progress",
    updatedAt: "2026-03-08T00:00:00Z",
    contributors: 25,
  },
  {
    id: "welcome-week-2026",
    title: "International Welcome Week 2026",
    type: "event",
    startsOn: "2026-02-02",
    endsOn: "2026-02-06",
    status: "finished",
    updatedAt: "2026-02-10T03:00:00Z",
    contributors: 38,
  },
  {
    id: "jakarta-culture-tour",
    title: "Jakarta Culture Tour",
    type: "other",
    startsOn: "2026-05-16",
    endsOn: "2026-05-16",
    status: "on_hold",
    updatedAt: "2026-03-01T08:00:00Z",
    contributors: 12,
  },
  {
    id: "asean-youth-conference",
    title: "ASEAN Youth Conference",
    type: "conference",
    startsOn: "2026-04-20",
    endsOn: "2026-04-22",
    status: "cancelled",
    updatedAt: "2026-02-20T08:00:00Z",
    contributors: 0,
  },
];

export const seedRecentIds: readonly string[] = ["batavia-camp-2026", "sut-camp"];
