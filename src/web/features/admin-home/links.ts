import type { Route } from "next";

export const projectHref = (id: string): Route => `/projects?open=${encodeURIComponent(id)}`;

export const taskHref = (id: string): Route => `/tasks?open=${encodeURIComponent(id)}`;
