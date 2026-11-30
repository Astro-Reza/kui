import { AdminProjects, normalizeSearch } from "../../../features/projects";

export const metadata = {
  title: "Projects · KUI Volunteer Tracker",
};

export default async function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  const { q } = await searchParams;
  return (
    <AdminProjects
      search={normalizeSearch(q)}
      projectHref={(id) => `/projects?open=${encodeURIComponent(id)}`}
    />
  );
}
