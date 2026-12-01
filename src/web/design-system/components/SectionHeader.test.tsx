import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { SectionHeader } from "./SectionHeader";

afterEach(cleanup);

test("a section header without an icon renders only its title", () => {
  const { container } = render(<SectionHeader title="Top performing volunteer" />);
  expect(screen.getByRole("heading", { level: 2, name: "Top performing volunteer" })).toBeDefined();
  expect(container.querySelector("svg")).toBeNull();
});

test("a section header with an icon keeps the title as its accessible name", () => {
  const { container } = render(<SectionHeader title="Top performing volunteer" icon="trophy" />);
  expect(screen.getByRole("heading", { level: 2, name: "Top performing volunteer" })).toBeDefined();
  expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
});
