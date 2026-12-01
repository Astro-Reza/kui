import { AdminProjects, normalizeSearch } from "../../../features/projects";

export const metadata = {
  title: "Projects · KUI Volunteer Tracker",
};

interface ProjectsPageProps {
  readonly searchParams: Promise<Readonly<Record<string, string | string[] | undefined>>>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const { q } = await searchParams;
  return (
    <AdminProjects
      search={normalizeSearch(q)}
      projectHref={(id) => `/projects?open=${encodeURIComponent(id)}`}
    />
  );
}
