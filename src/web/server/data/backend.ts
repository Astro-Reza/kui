import type {
  EnrollmentRepository,
  ProjectRepository,
  OpenTabRepository,
  RecentViewRepository,
  SignInFailureRepository,
  SnapshotSource,
  TaskRepository,
  UserRepository,
} from "@kui/core/ports";
import type { Clock } from "@kui/core/shared";

interface IdSource {
  next(prefix: "u" | "p" | "t" | "e"): string;
}

export interface Backend {
  readonly clock: Clock;
  readonly ids: IdSource;
  readonly snapshot: SnapshotSource;
  readonly users: UserRepository;
  readonly projects: ProjectRepository;
  readonly tasks: TaskRepository;
  readonly enrollments: EnrollmentRepository;
  readonly recentViews: RecentViewRepository;
  readonly openTabs: OpenTabRepository;
  readonly signInFailures: SignInFailureRepository;
}
