import type { Route } from "next";

export const projectHref = (id: string): Route => `/projects?open=${encodeURIComponent(id)}`;
