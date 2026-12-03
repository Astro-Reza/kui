import { RecordWorkspaceOpen } from "../../../../../features/open-tabs";
import { TaskControlPage } from "../../../../../features/task-control";

export const dynamic = "force-dynamic";

interface PageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  return (
    <>
      <RecordWorkspaceOpen kind="task" refId={id} />
      <TaskControlPage id={id} />
    </>
  );
}
