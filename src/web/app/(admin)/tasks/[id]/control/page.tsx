import { RecordWorkspaceOpen } from "../../../../../features/open-tabs";
import { AdminTaskBoard } from "../../../../../features/task-board";
import {
  EditSessionsChrome,
  TaskControlPage,
  loadEditSessionForControl,
} from "../../../../../features/task-control";
import { CreateTask } from "../../../../../features/task-list";
import { taskHref, taskTabs } from "../../tabs";

export const dynamic = "force-dynamic";

interface PageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const tabs = await loadEditSessionForControl("task", id);
  const entries = tabs.ok ? tabs.value : [];
  const activeTabId = `task:${id}`;

  return (
    <>
      <RecordWorkspaceOpen kind="task" refId={id} />
      <AdminTaskBoard
        tabs={taskTabs}
        activeTab="kanban"
        path="/tasks"
        search=""
        taskHref={taskHref}
        create={<CreateTask category="general" placement="toolbar" />}
      />
      <EditSessionsChrome tabs={entries} activeTabId={activeTabId} title="Edit Task" kind="task">
        <TaskControlPage id={id} embedded />
      </EditSessionsChrome>
    </>
  );
}
