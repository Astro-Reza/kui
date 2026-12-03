import { RecordWorkspaceOpen } from "../../../../../features/open-tabs";
import { ProjectControlPage } from "../../../../../features/project-control";

export const dynamic = "force-dynamic";

interface PageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  return (
    <>
      <RecordWorkspaceOpen kind="project" refId={id} />
      <ProjectControlPage id={id} />
    </>
  );
}
