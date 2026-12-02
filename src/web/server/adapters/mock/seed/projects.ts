import type { Project } from "@kui/core/projects";
import { project } from "./builders";

export const projects: Project[] = [
  project("p-orientation", "International Student Orientation", "camp", [-30, 12], -60, {
    status: "in_progress",
    heldFrom: null,
  }),
  project("p-expo", "Global Education Expo", "event", [-10, 20], -45, {
    status: "in_progress",
    heldFrom: null,
  }),
  project("p-festival", "Language Festival", "event", [-5, 25], -35, {
    status: "in_progress",
    heldFrom: null,
  }),
  project("p-summit", "Asia Youth Summit", "conference", [30, 33], -20, {
    status: "planned",
    heldFrom: null,
  }),
  project("p-briefing", "Semester Kickoff Briefing", "other", [8, 9], -12, {
    status: "planned",
    heldFrom: null,
  }),
  project("p-culture", "Culture Night", "event", [-90, -80], -120, {
    status: "finished",
    heldFrom: null,
  }),
  project("p-welcome", "Welcome Dinner", "event", [-60, -58], -100, {
    status: "finished",
    heldFrom: null,
  }),
  project("p-exchange", "Exchange Info Day", "event", [15, 15], -8, {
    status: "on_hold",
    heldFrom: "planned",
  }),
  project("p-booth", "Campus Fair Booth", "event", [-2, 14], -18, {
    status: "on_hold",
    heldFrom: "in_progress",
  }),
  project("p-retreat", "Volunteer Retreat", "camp", [5, 7], -30, {
    status: "cancelled",
    heldFrom: null,
    cancelledDaysAgo: 4,
  }),
  project("p-webinar", "Alumni Webinar Series", "conference", [40, 42], -15, {
    status: "cancelled",
    heldFrom: null,
    cancelledDaysAgo: 2,
  }),
  project("p-gallery", "Photo Gallery Night", "other", [-110, -105], -140, {
    status: "finished",
    heldFrom: null,
  }),
];
