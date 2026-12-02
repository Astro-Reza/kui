import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { activeEntry } from "./activeEntry";
import type { NavEntry } from "./NavItem";
import { Sidebar } from "./Sidebar";

const pathname = vi.hoisted(() => ({ current: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

const links = [{ href: "/" }, { href: "/projects" }, { href: "/volunteers" }] as const;

test.each([
  ["/", "/"],
  ["/projects", "/projects"],
  ["/projects/batavia-camp", "/projects"],
  ["/volunteers", "/volunteers"],
])("the active entry for %s is %s", (path, href) => {
  expect(activeEntry(links, path)?.href).toBe(href);
});

test("the root entry is active only on the root path", () => {
  expect(activeEntry([{ href: "/" }, { href: "/projects" }], "/volunteers")).toBeUndefined();
});

test("no entry is active when the path matches none", () => {
  expect(activeEntry(links.slice(1), "/settings")).toBeUndefined();
});

test("a path that only shares a prefix with an entry does not match it", () => {
  expect(activeEntry(links.slice(1), "/projects-archive")).toBeUndefined();
});

const entries: readonly NavEntry[] = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Design system", href: "/design-system", icon: "projects" },
];

afterEach(cleanup);

test("the sidebar marks the entry for the current URL as the current page", () => {
  pathname.current = "/design-system";
  render(<Sidebar entries={entries} user={{ name: "Reza", role: "Admin" }} />);
  const current = screen.getAllByRole("link").filter((link) => link.getAttribute("aria-current") === "page");
  expect(current.map((link) => link.textContent)).toEqual(["Design system"]);
});

test("without entries the sidebar shows the admin navigation in the Figma order", () => {
  pathname.current = "/tasks/general";
  render(<Sidebar user={{ name: "Reza", role: "Admin" }} />);
  const links = screen.getAllByRole("link");
  expect(links.map((link) => link.textContent)).toEqual([
    "Homepage",
    "Projects",
    "Task",
    "Volunteers",
    "Analytics",
  ]);
  expect(
    links.filter((link) => link.getAttribute("aria-current") === "page").map((link) => link.textContent),
  ).toEqual(["Task"]);
});

test("the account profile is the last sidebar child so it stays snapped to the bottom", () => {
  const { container } = render(<Sidebar entries={entries} user={{ name: "Reza", role: "Admin" }} />);
  const sidebar = container.querySelector("aside");
  expect(sidebar?.lastElementChild?.getAttribute("data-shell")).toBe("user-profile");
  expect(screen.getByText("Reza")).toBeDefined();
  expect(screen.getByText("Admin")).toBeDefined();
});
