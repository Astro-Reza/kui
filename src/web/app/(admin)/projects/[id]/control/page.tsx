import { RecordWorkspaceOpen } from "../../../../../features/open-tabs";
import { ProjectControlPage } from "../../../../../features/project-control";
import { AdminProjects, CreateProject } from "../../../../../features/projects";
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
      <AdminProjects
        search=""
        projectHref={(projectId) => `/projects?open=${encodeURIComponent(projectId)}`}
        renderCreate={(placement) => <CreateProject placement={placement} />}
      />
      <EditSessionsChrome tabs={entries} activeTabId={activeTabId} title="Edit Project" kind="project">
        <ProjectControlPage id={id} embedded formId={editFormId("project")} />
      </EditSessionsChrome>
    </>
  );
}
