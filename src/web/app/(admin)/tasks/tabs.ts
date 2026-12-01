import type { Route } from "next";
import type { TabItem } from "../../../design-system";

export const taskTabs: readonly TabItem[] = [
  { id: "kanban", label: "Kanban Board", href: "/tasks" },
  { id: "general", label: "General Task", href: "/tasks/general" },
  { id: "media_design", label: "Media and Design", href: "/tasks/media-design" },
  { id: "administration", label: "Administration", href: "/tasks/administration" },
];

export const taskHref = (id: string): Route => `/tasks?open=${encodeURIComponent(id)}`;

export type TaskSearchParams = Promise<Readonly<Record<string, string | string[] | undefined>>>;
