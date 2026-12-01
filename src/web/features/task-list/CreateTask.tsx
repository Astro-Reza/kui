import type { TaskCategory } from "@kui/core/tasks";
import { Button } from "../../design-system";
import { CreateTaskDialog } from "./CreateTaskDialog";
import type { TaskListQueries } from "./model";
import { taskListQueries } from "./queries";

interface CreateTaskProps {
  readonly category: TaskCategory;
  readonly placement: "toolbar" | "empty";
  readonly queries?: TaskListQueries;
}

export async function CreateTask({ category, placement, queries = taskListQueries }: CreateTaskProps) {
  const result = await queries.projects();
  if (!result.ok) {
    return placement === "toolbar" ? (
      <Button icon="plus" iconPosition="end" disabled>
        Create
      </Button>
    ) : null;
  }
  return <CreateTaskDialog projects={result.value} category={category} placement={placement} />;
}
