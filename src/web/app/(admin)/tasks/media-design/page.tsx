import { normalizeSearch } from "../../../../features/task-board";
import { RecordOpenedTask, TaskListPage } from "../../../../features/task-list";
import { taskHref, taskTabs, type TaskSearchParams } from "../tabs";

export const metadata = {
  title: "Tasks · KUI Volunteer Tracker",
};

export default async function MediaDesignTasksPage({
  searchParams,
}: {
  readonly searchParams: TaskSearchParams;
}) {
  const { q, open } = await searchParams;
  const opened = normalizeSearch(open);
  return (
    <>
      {opened !== "" && <RecordOpenedTask taskId={opened} />}
      <TaskListPage
        tabs={taskTabs}
        activeTab="media_design"
        category="media_design"
        path="/tasks/media-design"
        search={normalizeSearch(q)}
        taskHref={taskHref}
      />
    </>
  );
}
