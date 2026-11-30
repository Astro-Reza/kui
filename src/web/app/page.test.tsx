import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import HomePage from "./page";

test("home page names the product", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { level: 1, name: "KUI Volunteer Tracker" })).toBeDefined();
});
