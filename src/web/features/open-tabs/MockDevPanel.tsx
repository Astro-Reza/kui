import { cookies } from "next/headers";
import { dataSource } from "../../server/data/select";
import { fixtureAdminId, fixtureSeed } from "../../server/adapters/mock/fixtures";
import { MockDevTools } from "./MockDevTools";

export async function MockDevPanel() {
  if (process.env.NODE_ENV === "production" || dataSource() !== "mock") return null;
  const store = await cookies();
  const activeId = store.get("kui_mock_viewer")?.value ?? fixtureAdminId;
  const users = fixtureSeed.users
    .filter((user) => user.archivedAt === null)
    .map((user) => ({
      id: user.id,
      label: `${user.name} (${user.role})`,
    }));
  return <MockDevTools users={users} activeId={activeId} />;
}
