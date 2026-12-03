import { RecordWorkspaceOpen } from "../../../features/open-tabs";
import { AdminProjects, CreateProject, normalizeSearch } from "../../../features/projects";

export const metadata = {
  title: "Projects · KUI Volunteer Tracker",
};

interface ProjectsPageProps {
  readonly searchParams: Promise<Readonly<Record<string, string | string[] | undefined>>>;
}

const normalizeOpen = (value: string | string[] | undefined): string => {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw ?? "";
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const { q, open } = await searchParams;
  const opened = normalizeOpen(open);
  return (
    <>
      {opened !== "" && <RecordWorkspaceOpen kind="project" refId={opened} />}
      <AdminProjects
        search={normalizeSearch(q)}
        projectHref={(id) => `/projects?open=${encodeURIComponent(id)}`}
        renderCreate={(placement) => <CreateProject placement={placement} />}
      />
    </>
  );
}
