import { volunteerTable, type VolunteerFilter } from "@kui/core/admin";
import { adminRead } from "./read";

export const loadVolunteerTable = (filter: VolunteerFilter) =>
  adminRead(({ snapshot, today }) => volunteerTable(snapshot, filter, today));
