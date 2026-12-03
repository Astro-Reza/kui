import { CreateProjectDialog } from "./CreateProjectDialog";

interface CreateProjectProps {
  readonly placement: "toolbar" | "empty";
}

export function CreateProject({ placement }: CreateProjectProps) {
  return <CreateProjectDialog placement={placement} />;
}
