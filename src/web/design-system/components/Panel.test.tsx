import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { Button } from "./Button";
import { Panel, type PanelState } from "./Panel";

const states: readonly PanelState[] = [
  { kind: "content" },
  { kind: "empty", title: "No ongoing projects", body: "Projects in progress show here." },
  { kind: "no-results", title: "No matching projects", body: "Try another search." },
  { kind: "loading", layout: "list" },
  { kind: "error", title: "Couldn't load ongoing projects" },
];

const markers = (panel: HTMLElement) => ({
  content: within(panel).queryByText("Batavia Camp 2026") !== null,
  empty: within(panel).queryByText("No ongoing projects") !== null,
  noResults: within(panel).queryByText("No matching projects") !== null,
  loading: within(panel).queryByRole("status") !== null,
  error: within(panel).queryByRole("alert") !== null,
});

describe("Panel", () => {
  test.each(states)("INV-U1 a panel in state $kind renders exactly one state", (state) => {
    render(
      <Panel label="Ongoing projects" state={state}>
        <p>Batavia Camp 2026</p>
      </Panel>,
    );
    const panel = screen.getByRole("region", { name: "Ongoing projects" });
    const shown = Object.values(markers(panel)).filter(Boolean);
    expect(shown).toHaveLength(1);
    expect(panel.dataset["state"]).toBe(state.kind);
  });

  test("INV-U1 an error in one panel never removes another panel's content", () => {
    render(
      <>
        <Panel
          label="Ongoing projects"
          state={{
            kind: "error",
            title: "Couldn't load ongoing projects",
            action: (
              <Button size="compact" variant="secondary">
                Try again
              </Button>
            ),
          }}
        />
        <Panel label="Upcoming tasks">
          <p>Prepare Tax Document</p>
        </Panel>
      </>,
    );
    const failing = screen.getByRole("region", { name: "Ongoing projects" });
    const healthy = screen.getByRole("region", { name: "Upcoming tasks" });
    expect(within(failing).getByRole("alert")).toBeDefined();
    expect(within(failing).getByRole("button", { name: "Try again" })).toBeDefined();
    expect(within(healthy).getByText("Prepare Tax Document")).toBeDefined();
    expect(within(healthy).queryByRole("alert")).toBeNull();
  });

  test("a loading panel is marked busy", () => {
    render(<Panel label="Volunteers" state={{ kind: "loading", layout: "table" }} />);
    expect(screen.getByRole("region", { name: "Volunteers" }).getAttribute("aria-busy")).toBe("true");
  });
});
