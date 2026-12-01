import { bin, original, type Command, type FileSet } from "./harness.ts";

export const coreIndex = "src/core/shared/index.ts";
export const webPage = "src/web/app/design-system/page.tsx";
export const layoutCss = "src/web/app/layout.module.css";

export const coreProbe = "src/core/shared/probe.ts";
export const cleanCoreProbe: FileSet = { [coreProbe]: "export const probe = 1;\n" };

export const withLine = (path: string, line: string): FileSet => ({ [path]: `${line}\n${original(path)}` });

export const projectsFeature: FileSet = {
  "src/web/features/projects/index.ts": 'export { Projects } from "./Projects";\n',
  "src/web/features/projects/Projects.tsx":
    "export function Projects() {\n  return (\n    <section>\n      <h2>Projects</h2>\n    </section>\n  );\n}\n",
  "src/web/features/projects/projects.test.tsx": [
    'import { render, screen } from "@testing-library/react";',
    'import { expect, test } from "vitest";',
    'import { Projects } from "./Projects";',
    "",
    'test("projects shows its heading", () => {',
    "  render(<Projects />);",
    '  expect(screen.getByRole("heading", { name: "Projects" })).toBeDefined();',
    "});",
    "",
  ].join("\n"),
};

export const taskBoardFeature: FileSet = {
  "src/web/features/task-board/index.ts": "export const taskBoard = 1;\n",
  "src/web/features/task-board/task-board.test.tsx": [
    'import { expect, test } from "vitest";',
    'import { taskBoard } from "./index";',
    "",
    'test("task board exports its entry", () => {',
    "  expect(taskBoard).toBe(1);",
    "});",
    "",
  ].join("\n"),
};

export const eslint = (path: string): Command => bin("eslint", "--max-warnings", "0", path);

export const stylelint = (path: string): Command => bin("stylelint", "--max-warnings", "0", path);
