import { AdminTaskBoard, normalizeSearch } from "../../../features/task-board";
import { CreateTask, RecordOpenedTask } from "../../../features/task-list";
import { taskHref, taskTabs, type TaskSearchParams } from "./tabs";

export const metadata = {
  title: "Tasks · KUI Volunteer Tracker",
};

export default async function TaskBoardPage({ searchParams }: { readonly searchParams: TaskSearchParams }) {
  const { q, open } = await searchParams;
  const opened = normalizeSearch(open);
  return (
    <>
      {opened !== "" && <RecordOpenedTask taskId={opened} />}
      <AdminTaskBoard
        tabs={taskTabs}
        activeTab="kanban"
        path="/tasks"
        search={normalizeSearch(q)}
        taskHref={taskHref}
        create={<CreateTask category="general" placement="toolbar" />}
      />
    </>
  );
}
