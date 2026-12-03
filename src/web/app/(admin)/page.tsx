import { AdminHomePage } from "../../features/admin-home";
import { CreateProject } from "../../features/projects";
import { CreateTask } from "../../features/task-list";

export const metadata = {
  title: "Homepage · KUI Volunteer Tracker",
};

export default function HomePage() {
  return (
    <AdminHomePage
      createProject={<CreateProject placement="empty" />}
      createTask={<CreateTask category="general" placement="empty" />}
    />
  );
}
