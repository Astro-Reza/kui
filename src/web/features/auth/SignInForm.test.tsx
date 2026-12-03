import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { signInSessionExpiredTitle } from "@kui/core/people";
import { SignInForm } from "./SignInForm";

vi.mock("./actions", () => ({
  signIn: vi.fn(),
}));

describe("SignInForm", () => {
  test("keeps the username and shows session expired when requested", () => {
    render(<SignInForm savedUsername="reza" expired lockoutUntil={null} next={undefined} />);
    expect(screen.getByLabelText("Username").getAttribute("value")).toBe("reza");
    expect(screen.getByRole("status").textContent).toContain(signInSessionExpiredTitle);
  });
});
