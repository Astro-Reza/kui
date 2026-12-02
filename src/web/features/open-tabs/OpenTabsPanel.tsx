import { OpenTabsDockLive } from "./OpenTabsDockLive";
import { loadOpenTabs } from "./queries";

export async function OpenTabsPanel() {
  const result = await loadOpenTabs();
  if (!result.ok) return null;
  return <OpenTabsDockLive tabs={result.value} />;
}
