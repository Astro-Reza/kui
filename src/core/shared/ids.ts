declare const brand: unique symbol;

export type Brand<T, B extends string> = T & { readonly [brand]: B };

export type UserId = Brand<string, "UserId">;
export type ProjectId = Brand<string, "ProjectId">;
export type TaskId = Brand<string, "TaskId">;
export type EnrollmentId = Brand<string, "EnrollmentId">;

export const userId = (value: string): UserId => value as UserId;
export const projectId = (value: string): ProjectId => value as ProjectId;
export const taskId = (value: string): TaskId => value as TaskId;
export const enrollmentId = (value: string): EnrollmentId => value as EnrollmentId;
