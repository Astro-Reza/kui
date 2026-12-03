import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  exportHref,
  filterSummary,
  filterVolunteers,
  lastActiveLabel,
  pageSummary,
  positionOf,
  roleOf,
  sortByPoints,
  validateDraft,
  type Volunteer,
  type VolunteersLoad,
} from "./model";
import { Volunteers, type VolunteersProps } from "./Volunteers";

const today = "2027-12-08";
const now = "2027-12-08T02:30:00.000Z";

const volunteer = (overrides: Partial<Volunteer> & Pick<Volunteer, "id" | "name" | "points">): Volunteer => ({
  username: overrides.id,
  email: `${overrides.id}@mhs.unj.ac.id`,
  nim: "1501620031",
  division: "media_design",
  position: "member",
  activeTasks: 2,
  lastActiveOn: "2027-12-08",
  lastActiveAt: "2027-12-08T02:00:00.000Z",
  ...overrides,
});

const roster: readonly Volunteer[] = [
  volunteer({ id: "rizky", name: "Rizky Ananda Putra", points: 212, position: "ketua_tim" }),
  volunteer({ id: "winona", name: "Winona Rasha Janeesa", points: 194 }),
  volunteer({
    id: "salsabila",
    name: "Salsabila Rahma",
    points: 169,
    division: "administration",
    position: "ketua_administration",
    lastActiveOn: "2027-12-05",
    lastActiveAt: "2027-12-05T10:00:00.000Z",
  }),
  volunteer({
    id: "aditya",
    name: "Aditya Pratama",
    points: 176,
    position: "ketua_media_design",
    lastActiveOn: null,
    lastActiveAt: null,
  }),
];

const ok = () => Promise.resolve({ ok: true } as const);

const renderPage = (load: VolunteersLoad, overrides: Partial<VolunteersProps> = {}) => {
  const props: VolunteersProps = {
    load,
    onReload: vi.fn(),
    onAdd: vi.fn(ok),
    onEdit: vi.fn(ok),
    onRemove: vi.fn(ok),
    onExport: vi.fn(),
    ...overrides,
  };
  render(<Volunteers {...props} />);
  return props;
};

const ready: VolunteersLoad = { kind: "ready", volunteers: roster, topPoints: 212, today, now };

const panel = () => screen.getByRole("region", { name: "Volunteers" });

const bodyRows = () => within(panel()).getAllByRole("row").slice(1);

afterEach(cleanup);

describe("volunteer model", () => {
  test("search matches name or email, ignoring case and outer spaces", () => {
    const found = filterVolunteers(roster, { search: "  SALSA ", division: "all", role: "all" });
    expect(found.map((item) => item.id)).toEqual(["salsabila"]);
    const byEmail = filterVolunteers(roster, { search: "winona@", division: "all", role: "all" });
    expect(byEmail.map((item) => item.id)).toEqual(["winona"]);
  });

  test("division and role filters combine", () => {
    const found = filterVolunteers(roster, { search: "", division: "media_design", role: "division_head" });
    expect(found.map((item) => item.id)).toEqual(["aditya"]);
  });

  test("both division head positions map to one role and back by division", () => {
    expect(roleOf("ketua_media_design")).toBe("division_head");
    expect(roleOf("ketua_administration")).toBe("division_head");
    expect(positionOf("division_head", "administration")).toBe("ketua_administration");
    expect(positionOf("division_head", "media_design")).toBe("ketua_media_design");
  });

  test("points sort in both directions with the name as tie breaker", () => {
    const tied = [...roster, volunteer({ id: "ayu", name: "Ayu Lestari", points: 212 })];
    expect(sortByPoints(tied, "descending").map((item) => item.id)).toEqual([
      "ayu",
      "rizky",
      "winona",
      "aditya",
      "salsabila",
    ]);
    expect(sortByPoints(roster, "ascending")[0]?.id).toBe("salsabila");
  });

  test("last active reads in minutes and hours under a day, then days", () => {
    const now = "2027-12-08T02:00:00.000Z";
    expect(lastActiveLabel("2027-12-08T01:45:00.000Z", now, today)).toBe("15m ago");
    expect(lastActiveLabel("2027-12-07T12:00:00.000Z", now, today)).toBe("14h ago");
    expect(lastActiveLabel("2027-12-05T10:00:00.000Z", now, today)).toBe("3 days ago");
    expect(lastActiveLabel(null, now, today)).toBe("Never");
  });

  test("page summary counts the rows on the page", () => {
    expect(pageSummary(1, 48)).toBe("Showing 1–10 of 48");
    expect(pageSummary(5, 48)).toBe("Showing 41–48 of 48");
    expect(pageSummary(1, 0)).toBe("Showing 0 of 0");
  });

  test("the export link carries the format and the screen's filters", () => {
    expect(exportHref("pdf", { search: " nadia ", division: "administration", role: "member" })).toBe(
      "/volunteers/export?format=pdf&division=administration&role=member&query=nadia",
    );
    expect(exportHref("csv", { search: "", division: "all", role: "all" })).toBe(
      "/volunteers/export?format=csv&division=all&role=all",
    );
  });

  test("filter summary names each active filter", () => {
    expect(filterSummary({ search: "", division: "media_design", role: "division_head" })).toBe(
      "Media & Design · Division head. Change or clear the filters.",
    );
  });

  test("a draft needs a name, a username, a numeric NIM and an email", () => {
    expect(
      Object.keys(
        validateDraft({
          name: " ",
          username: "Nadia K",
          nim: "15A",
          email: "nadia",
          division: "media_design",
          position: "member",
        }),
      ).sort(),
    ).toEqual(["email", "name", "nim", "username"]);
    expect(
      validateDraft({
        name: "Nadia Kusuma Wardhani",
        username: "nadia.kusuma",
        nim: "1501620031",
        email: "nadia.kusuma@mhs.unj.ac.id",
        division: "media_design",
        position: "member",
      }),
    ).toEqual({});
  });
});

describe("volunteers page", () => {
  test("lists volunteers by points with division, role and last active", () => {
    renderPage(ready);
    const rows = bodyRows();
    expect(rows.map((row) => within(row).getAllByRole("cell")[1]?.textContent)).toEqual([
      expect.stringContaining("Rizky Ananda Putra"),
      expect.stringContaining("Winona Rasha Janeesa"),
      expect.stringContaining("Aditya Pratama"),
      expect.stringContaining("Salsabila Rahma"),
    ]);
    const first = rows[0];
    if (first === undefined) throw new Error("no rows");
    expect(within(first).getByText("Team lead")).toBeDefined();
    expect(within(first).getByText("30m ago")).toBeDefined();
    expect(screen.getByText("Showing 1–4 of 4")).toBeDefined();
  });

  test("the top scorer fills the meter and others are measured against them", () => {
    renderPage(ready);
    const top = screen.getByRole("meter", { name: "Rizky Ananda Putra points against the top scorer" });
    const other = screen.getByRole("meter", { name: "Salsabila Rahma points against the top scorer" });
    expect(top.getAttribute("value")).toBe("1");
    expect(Number(other.getAttribute("value"))).toBeCloseTo(169 / 212);
  });

  test("the points header toggles the order", () => {
    renderPage(ready);
    fireEvent.click(screen.getByRole("button", { name: "Points" }));
    expect(within(bodyRows()[0] ?? panel()).getByText("Salsabila Rahma")).toBeDefined();
  });

  test("division segments show counts and filter the table", () => {
    renderPage(ready);
    const divisions = screen.getByRole("radiogroup", { name: "Division" });
    expect(within(divisions).getByText("3")).toBeDefined();
    fireEvent.click(within(divisions).getByRole("radio", { name: /Administration/ }));
    expect(bodyRows()).toHaveLength(1);
  });

  test("INV-U1 a filter that matches nothing shows no results, and Clear filters restores the table", () => {
    renderPage(ready);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search volunteers by name or email" }), {
      target: { value: "nobody" },
    });
    expect(panel().dataset["state"]).toBe("no-results");
    expect(screen.getByText("No volunteers match these filters")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(panel().dataset["state"]).toBe("content");
    expect(bodyRows()).toHaveLength(4);
  });

  test("the role filter narrows the table", () => {
    renderPage(ready);
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Division head", hidden: true }));
    expect(bodyRows()).toHaveLength(2);
  });

  test("INV-U1 no volunteers shows the empty state with Add volunteer", () => {
    renderPage({ kind: "ready", volunteers: [], topPoints: 0, today, now });
    expect(panel().dataset["state"]).toBe("empty");
    expect(within(panel()).getByRole("button", { name: "Add volunteer" })).toBeDefined();
  });

  test("INV-U1 loading shows the table skeleton and no rows", () => {
    renderPage({ kind: "loading" });
    expect(panel().dataset["state"]).toBe("loading");
    expect(within(panel()).queryByRole("table")).toBeNull();
  });

  test("INV-U1 an error shows Try again, which reloads the table only", () => {
    const props = renderPage({ kind: "error" });
    expect(panel().dataset["state"]).toBe("error");
    expect(screen.getByText("Couldn't load volunteers")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(props.onReload).toHaveBeenCalledTimes(1);
  });

  test("selecting rows shows the selection bar, and Delete removes them after confirming", async () => {
    const props = renderPage(ready);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Rizky Ananda Putra" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Salsabila Rahma" }));
    const bar = screen.getByRole("region", { name: "Selection" });
    expect(within(bar).getByText("2 selected")).toBeDefined();
    fireEvent.click(within(bar).getByRole("button", { name: "Delete 2 volunteers" }));
    fireEvent.click(await screen.findByRole("button", { name: "Remove 2 volunteers" }));
    await vi.waitFor(() => {
      expect(screen.queryByRole("region", { name: "Selection" })).toBeNull();
    });
    expect(props.onRemove).toHaveBeenCalledWith(["rizky", "salsabila"]);
  });

  test("select all selects only the rows on the page", () => {
    renderPage(ready);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(screen.getByText("4 selected")).toBeDefined();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(screen.queryByRole("region", { name: "Selection" })).toBeNull();
  });

  test("a failed remove keeps the dialog open with the reason", async () => {
    renderPage(ready, {
      onRemove: () => Promise.resolve({ ok: false, error: "unavailable" } as const),
    });
    fireEvent.click(screen.getByRole("button", { name: "Remove Winona Rasha Janeesa" }));
    fireEvent.click(await screen.findByRole("button", { name: "Remove volunteer" }));
    expect(await screen.findByText("Couldn't save the change. Your data is safe. Try again.")).toBeDefined();
  });

  test("edit opens the dialog filled with the volunteer and saves the change", async () => {
    const props = renderPage(ready);
    fireEvent.click(screen.getByRole("button", { name: "Edit Salsabila Rahma" }));
    const name = await screen.findByLabelText<HTMLInputElement>("Full name");
    expect(name.value).toBe("Salsabila Rahma");
    expect(screen.getByLabelText<HTMLSelectElement>("Position").value).toBe("division_head");
    fireEvent.change(name, { target: { value: "Salsabila Rahmawati" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await vi.waitFor(() => {
      expect(props.onEdit).toHaveBeenCalledWith(
        "salsabila",
        expect.objectContaining({ name: "Salsabila Rahmawati", position: "ketua_administration" }),
      );
    });
  });

  test("add shows field errors and does not save an invalid volunteer", async () => {
    const props = renderPage(ready);
    fireEvent.click(screen.getAllByRole("button", { name: "Add volunteer" })[0] ?? panel());
    const dialog = await screen.findByRole("dialog", { name: "Add volunteer" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Add volunteer" }));
    expect(await within(dialog).findByText("Enter the volunteer's full name.")).toBeDefined();
    expect(props.onAdd).not.toHaveBeenCalled();
  });

  test("a taken username shows on the username field", async () => {
    renderPage(ready, { onEdit: () => Promise.resolve({ ok: false, error: "username_taken" } as const) });
    fireEvent.click(screen.getByRole("button", { name: "Edit Winona Rasha Janeesa" }));
    fireEvent.click(await screen.findByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("This username is already taken.")).toBeDefined();
    expect(screen.getByLabelText("Username").getAttribute("aria-invalid")).toBe("true");
  });

  test("export stays disabled until an export handler is given", () => {
    renderPage(ready, { onExport: undefined });
    expect(screen.getByRole("button", { name: "Export" }).hasAttribute("disabled")).toBe(true);
    expect(screen.queryByRole("menuitem", { name: "CSV", hidden: true })).toBeNull();
  });

  test("export sends the chosen format with the current filters", () => {
    const props = renderPage(ready);
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Member", hidden: true }));
    fireEvent.click(screen.getByRole("menuitem", { name: "XLSX", hidden: true }));
    expect(props.onExport).toHaveBeenCalledWith("xlsx", { search: "", division: "all", role: "member" });
  });
});
