import fc from "fast-check";
import { describe, expect, test } from "vitest";
import { err, ok } from "./result";

describe("Result", () => {
  test("ok carries any value unchanged", () => {
    fc.assert(
      fc.property(fc.anything(), (value) => {
        expect(ok(value)).toEqual({ ok: true, value });
      }),
    );
  });

  test("err carries any error unchanged", () => {
    fc.assert(
      fc.property(fc.anything(), (error) => {
        expect(err(error)).toEqual({ ok: false, error });
      }),
    );
  });
});
