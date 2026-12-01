import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { DataTable } from "./DataTable";

afterEach(cleanup);

test("the table scroll area is a keyboard-focusable region named after the caption", () => {
  render(
    <DataTable
      caption="Volunteers"
      columns={[{ key: "name", header: "Name" }]}
      rows={[{ id: "1", label: "Reza", cells: { name: "Reza" } }]}
    />,
  );
  const region = screen.getByRole("region", { name: "Volunteers table" });
  expect(region.tabIndex).toBe(0);
  expect(region.querySelector("table")).not.toBeNull();
});
