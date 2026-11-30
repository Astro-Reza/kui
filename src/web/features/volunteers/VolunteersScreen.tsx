"use client";

import { useRouter } from "next/navigation";
import {
  exportHref,
  type ActionError,
  type Outcome,
  type VolunteerDraft,
  type VolunteersLoad,
} from "./model";
import { Volunteers } from "./Volunteers";

type ActionResult = { readonly ok: true } | { readonly ok: false; readonly error: ActionError };

export interface VolunteersScreenProps {
  readonly load: VolunteersLoad;
  readonly addVolunteer: (input: VolunteerDraft) => Promise<ActionResult>;
  readonly updateVolunteer: (input: VolunteerDraft & { readonly id: string }) => Promise<ActionResult>;
  readonly archiveVolunteers: (input: { readonly ids: readonly string[] }) => Promise<ActionResult>;
}

const outcome = (result: ActionResult): Outcome =>
  result.ok ? { ok: true } : { ok: false, error: result.error };

export function VolunteersScreen({
  load,
  addVolunteer,
  updateVolunteer,
  archiveVolunteers,
}: VolunteersScreenProps) {
  const router = useRouter();
  return (
    <Volunteers
      load={load}
      onReload={() => {
        router.refresh();
      }}
      onAdd={async (draft) => outcome(await addVolunteer(draft))}
      onEdit={async (id, draft) => outcome(await updateVolunteer({ id, ...draft }))}
      onRemove={async (ids) => outcome(await archiveVolunteers({ ids }))}
      onExport={(format, filters) => {
        window.location.assign(exportHref(format, filters));
      }}
    />
  );
}
