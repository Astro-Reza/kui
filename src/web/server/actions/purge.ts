import { purgeableTasks } from "@kui/core/tasks";
import type { Backend } from "../data/backend";

export const purgeCancelledTasks = async (data: Backend): Promise<void> => {
  const expired = purgeableTasks(await data.tasks.all(), data.clock.today());
  await data.tasks.remove(expired.map((task) => task.id));
};
