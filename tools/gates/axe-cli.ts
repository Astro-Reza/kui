import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { seriousViolations } from "./axe-scan.ts";

const [file] = process.argv.slice(2);
if (file === undefined) {
  console.error("[axe] pass an HTML file");
  process.exitCode = 2;
} else {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.setContent(readFileSync(file, "utf8"));
    const findings = await seriousViolations(page);
    for (const finding of findings) {
      console.error(`[axe] ${finding.impact} ${finding.id}: ${finding.targets.join(", ")}`);
    }
    process.exitCode = findings.length === 0 ? 0 : 1;
  } finally {
    await browser.close();
  }
}
