"use server";

import { archive, createVolunteer, editVolunteer, isVolunteer } from "@kui/core/people";
import { err, ok, userId } from "@kui/core/shared";
import { adminAction } from "./guard";
import { refreshAdmin } from "./refresh";
import { archiveInput, volunteerInput, volunteerUpdate } from "./schemas";

export const addVolunteer = adminAction(volunteerInput, async ({ input, data }) => {
  const result = createVolunteer(userId(data.ids.next("u")), input, await data.users.all());
  if (result.ok) await data.users.save(result.value);
  return refreshAdmin(result);
});

export const updateVolunteer = adminAction(volunteerUpdate, async ({ input, data }) => {
  const user = await data.users.byId(input.id);
  if (user === null || !isVolunteer(user)) return err("not_found");
  const result = editVolunteer(user, input, await data.users.all());
  if (result.ok) await data.users.save(result.value);
  return refreshAdmin(result);
});

export const archiveVolunteers = adminAction(archiveInput, async ({ input, data }) => {
  const users = await data.users.all();
  const targets = users.filter((u) => input.ids.includes(u.id) && isVolunteer(u) && u.archivedAt === null);
  if (targets.length === 0) return err("not_found");
  const now = data.clock.now();
  await Promise.all(targets.map((u) => data.users.save(archive(u, now))));
  return refreshAdmin(ok({ archived: targets.length }));
});
