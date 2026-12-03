import { AdminTaskBoard, normalizeSearch } from "../../../features/task-board";
import { RecordWorkspaceOpen } from "../../../features/open-tabs";
import { CreateTask } from "../../../features/task-list";
import { taskHref, taskTabs, type TaskSearchParams } from "./tabs";

export const metadata = {
  title: "Tasks · KUI Volunteer Tracker",
};

export default async function TaskBoardPage({ searchParams }: { readonly searchParams: TaskSearchParams }) {
  const { q, open } = await searchParams;
  const opened = normalizeSearch(open);
  return (
    <>
      {opened !== "" && <RecordWorkspaceOpen kind="task" refId={opened} />}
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
