import type { Result } from "@kui/core/shared";
import { revalidatePath } from "next/cache";

export const refreshAdmin = <T, E>(result: Result<T, E>): Result<T, E> => {
  if (result.ok) revalidatePath("/", "layout");
  return result;
};
