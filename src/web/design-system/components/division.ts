export type Division = "head" | "hospitality" | "media" | "admin";

export const divisionLabel: Readonly<Record<Division, string>> = {
  head: "Leadership",
  hospitality: "Hospitality",
  media: "Media & Design",
  admin: "Administration",
};
