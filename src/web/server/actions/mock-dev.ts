"use server";

import { err, ok } from "@kui/core/shared";
import { z } from "zod";
import { adminAction } from "./guard";
import { dataSource, resetMockBackend } from "../data/select";

const mockOnly = (): boolean => dataSource() === "mock" && process.env.NODE_ENV !== "production";

export const resetMockData = adminAction(z.object({}), () => {
  if (!mockOnly()) return Promise.resolve(err("unavailable"));
  resetMockBackend();
  return Promise.resolve(ok(null));
});
