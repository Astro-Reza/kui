import { loadTaskColumn } from "../../server/queries/tasks";
import type { BoardQueries } from "./model";

export const boardQueries: BoardQueries = {
  column: loadTaskColumn,
};
