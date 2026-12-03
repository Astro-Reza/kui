import { addVolunteer, archiveVolunteers, updateVolunteer } from "../../server/actions/volunteers";
import { loadVolunteerTable } from "../../server/queries/volunteers";
import type { VolunteersLoad } from "./model";
import { VolunteersScreen } from "./VolunteersScreen";

const everyone = { query: "", division: "all", positions: [] } as const;

const screen = (load: VolunteersLoad) => (
  <VolunteersScreen
    load={load}
    addVolunteer={addVolunteer}
    updateVolunteer={updateVolunteer}
    archiveVolunteers={archiveVolunteers}
  />
);

export async function VolunteersPage() {
  const result = await loadVolunteerTable(everyone);
  return screen(
    result.ok
      ? {
          kind: "ready",
          volunteers: result.value.rows,
          topPoints: result.value.topPoints,
          today: result.value.today,
          now: result.value.now,
        }
      : { kind: "error" },
  );
}

export function VolunteersLoading() {
  return screen({ kind: "loading" });
}
