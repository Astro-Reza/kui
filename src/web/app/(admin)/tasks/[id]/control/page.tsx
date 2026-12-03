import { RecordWorkspaceOpen } from "../../../../../features/open-tabs";
import {
  EditSessionsChrome,
  TaskControlPage,
  loadEditSessionForControl,
} from "../../../../../features/task-control";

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
      <EditSessionsChrome tabs={entries} activeTabId={activeTabId} title="Edit Task" kind="task">
        <TaskControlPage id={id} embedded />
      </EditSessionsChrome>
    </>
  );
}
