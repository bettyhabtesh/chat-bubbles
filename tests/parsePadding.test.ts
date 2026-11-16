import { describe, it, expect } from "vitest";
import { parsePadding } from "../src/utils/parsePadding";

describe("parsePadding", () => {
  it("expands 1–4 value shorthands", () => {
    expect(parsePadding("10px")).toEqual({
      top: "10px",
      right: "10px",
      bottom: "10px",
      left: "10px",
    });
    expect(parsePadding("10px 20px")).toEqual({
      top: "10px",
      right: "20px",
      bottom: "10px",
      left: "20px",
    });
    expect(parsePadding("1px 2px 3px 4px")).toEqual({
      top: "1px",
      right: "2px",
      bottom: "3px",
      left: "4px",
    });
  });
});
