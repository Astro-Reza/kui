import type { BetterAuthOptions } from "better-auth";
import type { Backend } from "../data/backend";

export type AuthDatabaseFactory = (data: Backend) => BetterAuthOptions["database"];

export const tursoAuthDatabase: AuthDatabaseFactory | null = null;
