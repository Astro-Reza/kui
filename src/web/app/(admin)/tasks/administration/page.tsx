import { normalizeSearch } from "../../../../features/task-board";
import { RecordOpenedTask, TaskListPage } from "../../../../features/task-list";
import { taskHref, taskTabs, type TaskSearchParams } from "../tabs";

export const metadata = {
  title: "Tasks · KUI Volunteer Tracker",
};

export default async function AdministrationTasksPage({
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
        activeTab="administration"
        category="administration"
        path="/tasks/administration"
        search={normalizeSearch(q)}
        taskHref={taskHref}
      />
    </>
  );
}
