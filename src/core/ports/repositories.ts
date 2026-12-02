import type { Snapshot } from "../admin/snapshot";
import type { Enrollment } from "../enrollment/enrollment";
import type { SignInFailure } from "../people/lockout";
import type { User } from "../people/user";
import type { Project } from "../projects/project";
import type { ProjectId, TaskId, UserId } from "../shared";
import type { Task } from "../tasks/task";
import type { OpenTab, RecentView, WorkspaceRef } from "../workspace/workspace";

export interface SnapshotSource {
  load(): Promise<Snapshot>;
}

export interface UserRepository {
  all(): Promise<User[]>;
  byId(id: UserId): Promise<User | null>;
  save(user: User): Promise<void>;
}

export interface ProjectRepository {
  all(): Promise<Project[]>;
  byId(id: ProjectId): Promise<Project | null>;
  save(project: Project): Promise<void>;
  remove(ids: readonly ProjectId[]): Promise<void>;
}

export interface TaskRepository {
  all(): Promise<Task[]>;
  byId(id: TaskId): Promise<Task | null>;
  byProject(id: ProjectId): Promise<Task[]>;
  save(task: Task): Promise<void>;
  remove(ids: readonly TaskId[]): Promise<void>;
}

export interface EnrollmentRepository {
  all(): Promise<Enrollment[]>;
  byTask(id: TaskId): Promise<Enrollment[]>;
  byUser(id: UserId): Promise<Enrollment[]>;
  save(enrollment: Enrollment): Promise<void>;
}

export interface RecentViewRepository {
  byUser(id: UserId): Promise<RecentView[]>;
  save(view: RecentView): Promise<void>;
}

export interface OpenTabRepository {
  byUser(id: UserId): Promise<OpenTab[]>;
  save(tab: OpenTab): Promise<void>;
  remove(userId: UserId, ref: WorkspaceRef): Promise<void>;
}

export interface SignInFailureRepository {
  byUsername(username: string): Promise<SignInFailure[]>;
  add(failure: SignInFailure): Promise<void>;
  clear(username: string): Promise<void>;
}
