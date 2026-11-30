export const cx = (...names: readonly (string | false | null | undefined)[]): string =>
  names.filter((name): name is string => typeof name === "string" && name !== "").join(" ");
