import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import type { NavEntry } from "./NavItem";
import { Sidebar } from "./Sidebar";

const pathname = vi.hoisted(() => ({ current: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

const entries: readonly NavEntry[] = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Projects", href: "/projects" as NavEntry["href"], icon: "projects" },
  { label: "Volunteers", href: "/volunteers" as NavEntry["href"], icon: "volunteers" },
];

const user = { name: "Reza", role: "Admin" };

afterEach(cleanup);

const current = () =>
  screen.getAllByRole("link").filter((link) => link.getAttribute("aria-current") === "page");

test.each([
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/projects/batavia-camp", "Projects"],
  ["/volunteers", "Volunteers"],
])("the sidebar marks the entry for %s as the current page", (path, label) => {
  pathname.current = path;
  render(<Sidebar entries={entries} user={user} />);
  expect(current().map((link) => link.textContent)).toEqual([label]);
});

test("the sidebar marks no entry when the path matches none", () => {
  pathname.current = "/settings";
  render(<Sidebar entries={entries.slice(1)} user={user} />);
  expect(current()).toEqual([]);
});

test("a path that only shares a prefix with an entry does not match it", () => {
  pathname.current = "/projects-archive";
  render(<Sidebar entries={entries.slice(1)} user={user} />);
  expect(current()).toEqual([]);
});
