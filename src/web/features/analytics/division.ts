import type { Division as DesignDivision } from "../../design-system";
import type { Division } from "./model";

export const designDivision: Readonly<Record<Division, DesignDivision>> = {
  media_design: "media",
  administration: "admin",
};

export const divisionOrder: readonly Division[] = ["media_design", "administration"];
