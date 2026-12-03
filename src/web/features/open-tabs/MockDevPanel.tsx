import { dataSource } from "../../server/data/select";
import { MockDevTools } from "./MockDevTools";

export function MockDevPanel() {
  if (process.env.NODE_ENV === "production" || dataSource() !== "mock") return null;
  return <MockDevTools />;
}
