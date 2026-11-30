import { AxeBuilder } from "@axe-core/playwright";
import type { Page } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

export interface AxeFinding {
  readonly id: string;
  readonly impact: string;
  readonly targets: readonly string[];
}

export const seriousViolations = async (page: Page): Promise<AxeFinding[]> => {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((violation) => failingImpacts.has(violation.impact ?? ""))
    .map((violation) => ({
      id: violation.id,
      impact: violation.impact ?? "",
      targets: violation.nodes.map((node) => node.target.join(" ")),
    }));
};
