import type { ESLint } from "eslint";
import { actionThroughGuard } from "./action-through-guard.ts";
import { featurePublicEntry } from "./feature-public-entry.ts";
import { noComments } from "./no-comments.ts";
import { noAutomaticRepeat } from "./no-retry.ts";

export const local: ESLint.Plugin = {
  meta: { name: "local" },
  rules: {
    "no-comments": noComments,
    "no-retry": noAutomaticRepeat,
    "action-through-guard": actionThroughGuard,
    "feature-public-entry": featurePublicEntry,
  },
};
