import { RecordWorkspaceOpen } from "../../../../../features/open-tabs";
import { ProjectControlPage } from "../../../../../features/project-control";
import {
  EditSessionsChrome,
  editFormId,
  loadEditSessionForControl,
} from "../../../../../features/task-control";

export const dynamic = "force-dynamic";

interface PageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const tabs = await loadEditSessionForControl("project", id);
  const entries = tabs.ok ? tabs.value : [];
  const activeTabId = `project:${id}`;

  return (
    <>
      <RecordWorkspaceOpen kind="project" refId={id} />
      <EditSessionsChrome tabs={entries} activeTabId={activeTabId} title="Edit Project" kind="project">
        <ProjectControlPage id={id} embedded formId={editFormId("project")} />
      </EditSessionsChrome>
    </>
  );
}
