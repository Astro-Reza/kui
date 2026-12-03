export const devSeedPassword = (): string => {
  const fromEnv = process.env["KUI_DEV_SEED_PASSWORD"];
  if (fromEnv !== undefined && fromEnv !== "") return fromEnv;
  if (process.env.NODE_ENV === "production") return "";
  return "kui-dev-seed";
};
