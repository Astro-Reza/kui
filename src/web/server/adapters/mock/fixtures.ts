import type { Enrollment } from "@kui/core/enrollment";
import type { Division, Position, User } from "@kui/core/people";
import type { Project } from "@kui/core/projects";
import {
  addDays,
  enrollmentId,
  projectId,
  taskId,
  userId,
  type Instant,
  type LocalDate,
} from "@kui/core/shared";
import type { Task, TaskCategory } from "@kui/core/tasks";
import type { MemorySeed } from "./memory";

export const fixtureNow = "2027-12-08T02:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;
const dayMs = 86_400_000;
const at = (days: number): Instant =>
  new Date(Date.parse(fixtureNow) + days * dayMs).toISOString() as Instant;
const on = (days: number): LocalDate => addDays(today, days);

export const fixtureAdminId = userId("admin-reza");

const admin = (id: string, name: string, position: Position): User => ({
  id: userId(id),
  role: "admin",
  username: id.replace("admin-", ""),
  name,
  email: `${id.replace("admin-", "")}@kui.unj.ac.id`,
  nim: null,
  position,
  division: null,
  archivedAt: null,
});

const volunteer = (
  n: number,
  name: string,
  division: Division,
  position: Position = "member",
  archivedAt: Instant | null = null,
): User => ({
  id: userId(`v${String(n)}`),
  role: "volunteer",
  username: name.toLowerCase().replace(/[^a-z]+/g, "."),
  name,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@mhs.unj.ac.id`,
  nim: `15126200${String(n).padStart(2, "0")}`,
  position,
  division,
  archivedAt,
});

const users: User[] = [
  admin("admin-reza", "Reza Pratama", "staff"),
  admin("admin-sari", "Sari Wulandari", "ketua_tim"),
  volunteer(1, "Ayu Lestari", "media_design", "ketua_media_design"),
  volunteer(2, "Bima Saputra", "administration", "ketua_administration"),
  volunteer(3, "Citra Maharani", "media_design"),
  volunteer(4, "Dimas Ramadhan", "administration", "sekretaris"),
  volunteer(5, "Eka Putri", "media_design", "ketua_hospitality"),
  volunteer(6, "Fajar Nugroho", "administration"),
  volunteer(7, "Gita Anjani", "media_design"),
  volunteer(8, "Hadi Wibowo", "administration"),
  volunteer(9, "Intan Permata", "media_design"),
  volunteer(10, "Joko Santoso", "administration", "member", at(-40)),
];

const project = (
  id: string,
  title: string,
  type: Project["type"],
  window: [number, number],
  created: number,
  state: Pick<Project, "status" | "heldFrom">,
): Project =>
  ({
    id: projectId(id),
    title,
    type,
    startsOn: on(window[0]),
    endsOn: on(window[1]),
    pointsTarget: 40,
    createdAt: at(created),
    updatedAt: at(Math.min(0, created + 10)),
    ...state,
  }) as Project;

const projects: Project[] = [
  project("p-orientation", "International Student Orientation", "camp", [-30, 12], -60, {
    status: "in_progress",
    heldFrom: null,
  }),
  project("p-expo", "Global Education Expo", "event", [-10, 20], -45, {
    status: "in_progress",
    heldFrom: null,
  }),
  project("p-summit", "Asia Youth Summit", "conference", [30, 33], -20, {
    status: "planned",
    heldFrom: null,
  }),
  project("p-culture", "Culture Night", "event", [-90, -80], -120, { status: "finished", heldFrom: null }),
  project("p-exchange", "Exchange Info Day", "event", [15, 15], -8, {
    status: "on_hold",
    heldFrom: "planned",
  }),
  project("p-retreat", "Volunteer Retreat", "camp", [5, 7], -30, { status: "cancelled", heldFrom: null }),
];

let position = 0;
const task = (
  id: string,
  project: string,
  title: string,
  category: TaskCategory,
  due: number,
  points: number,
  spots: number,
  state: Pick<Task, "status" | "backlogReason" | "completedOn">,
): Task => {
  position += 1;
  return {
    id: taskId(id),
    projectId: projectId(project),
    title,
    category,
    dueOn: on(due),
    points,
    spots,
    position,
    createdAt: at(-50),
    updatedAt: at(-1),
    ...state,
  } as Task;
};

const open = { status: "backlog", backlogReason: "none", completedOn: null } as const;
const prep = { status: "preparation", backlogReason: "none", completedOn: null } as const;
const doing = { status: "in_progress", backlogReason: "none", completedOn: null } as const;
const done = (day: number) => ({ status: "finished", backlogReason: "none", completedOn: on(day) }) as const;

const tasks: Task[] = [
  task("t-buddy", "p-orientation", "Airport pickup buddies", "general", 2, 10, 6, prep),
  task("t-welcome-kit", "p-orientation", "Welcome kit design", "media_design", -6, 15, 2, done(-7)),
  task("t-campus-tour", "p-orientation", "Campus tour guides", "general", 4, 8, 4, open),
  task("t-visa-list", "p-orientation", "Visa document checklist", "administration", -3, 12, 2, done(-2)),
  task("t-orientation-video", "p-orientation", "Orientation recap video", "media_design", 10, 20, 2, doing),
  task("t-attendance", "p-orientation", "Attendance sheets", "administration", 5, 6, 2, prep),
  task("t-expo-booth", "p-expo", "Booth layout poster", "media_design", 6, 15, 2, open),
  task("t-expo-registration", "p-expo", "Visitor registration desk", "administration", 9, 10, 3, open),
  task("t-expo-ushers", "p-expo", "Ushers and hosts", "general", 12, 8, 5, open),
  task("t-expo-social", "p-expo", "Social media countdown", "media_design", 3, 12, 1, doing),
  task("t-summit-invites", "p-summit", "Speaker invitation letters", "administration", 20, 10, 2, open),
  task("t-summit-branding", "p-summit", "Summit branding kit", "media_design", 18, 18, 2, {
    status: "backlog",
    backlogReason: "on_hold",
    completedOn: null,
  }),
  task("t-culture-stage", "p-culture", "Stage decoration", "general", -85, 12, 4, done(-84)),
  task("t-culture-mc", "p-culture", "MC script", "administration", -86, 8, 1, done(-88)),
  task("t-retreat-rundown", "p-retreat", "Retreat rundown", "general", 3, 10, 3, {
    status: "backlog",
    backlogReason: "cancelled",
    completedOn: null,
  }),
];

let serial = 0;
const enrollment = (
  task: string,
  user: number,
  state: Enrollment["state"],
  enrolledDay: number,
  review?: { day: number; points: number | null },
): Enrollment => {
  serial += 1;
  return {
    id: enrollmentId(`e${String(serial)}`),
    taskId: taskId(task),
    userId: userId(`v${String(user)}`),
    state,
    enrolledAt: at(enrolledDay),
    withdrawnAt: state === "withdrawn" ? at(enrolledDay + 1) : null,
    reviewedAt: review === undefined ? null : at(review.day),
    reviewedBy: review === undefined ? null : fixtureAdminId,
    confirmedPoints: review?.points ?? null,
  };
};

const enrollments: Enrollment[] = [
  enrollment("t-welcome-kit", 1, "confirmed", -20, { day: -6, points: 15 }),
  enrollment("t-welcome-kit", 3, "in_review", -19),
  enrollment("t-visa-list", 2, "confirmed", -15, { day: -1, points: 12 }),
  enrollment("t-visa-list", 4, "confirmed", -15, { day: -1, points: 12 }),
  enrollment("t-culture-stage", 1, "confirmed", -100, { day: -83, points: 12 }),
  enrollment("t-culture-stage", 5, "confirmed", -100, { day: -83, points: 12 }),
  enrollment("t-culture-stage", 6, "rejected", -100, { day: -83, points: null }),
  enrollment("t-culture-stage", 10, "confirmed", -100, { day: -83, points: 12 }),
  enrollment("t-culture-mc", 8, "confirmed", -95, { day: -87, points: 8 }),
  enrollment("t-buddy", 3, "enrolled", -5),
  enrollment("t-buddy", 5, "enrolled", -5),
  enrollment("t-buddy", 6, "enrolled", -4),
  enrollment("t-buddy", 7, "withdrawn", -6),
  enrollment("t-campus-tour", 9, "enrolled", -3),
  enrollment("t-orientation-video", 1, "enrolled", -10),
  enrollment("t-orientation-video", 7, "enrolled", -10),
  enrollment("t-attendance", 4, "enrolled", -2),
  enrollment("t-expo-booth", 9, "enrolled", -1),
  enrollment("t-expo-registration", 2, "enrolled", -2),
  enrollment("t-expo-social", 7, "enrolled", -8),
  enrollment("t-retreat-rundown", 8, "enrolled", -12),
];

export const fixtureSeed: MemorySeed = {
  users,
  projects,
  tasks,
  enrollments,
  recentViews: [
    { kind: "project", refId: projectId("p-orientation"), userId: fixtureAdminId, viewedAt: at(-1) },
    { kind: "project", refId: projectId("p-expo"), userId: fixtureAdminId, viewedAt: at(-2) },
    { kind: "task", refId: taskId("t-buddy"), userId: fixtureAdminId, viewedAt: at(-1) },
    { kind: "task", refId: taskId("t-expo-booth"), userId: fixtureAdminId, viewedAt: at(-3) },
  ],
};
