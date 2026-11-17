import { describe, expect, it } from "vitest";
import { estimate } from "./estimate";

describe("sample quote estimate", () => {
  it("prices a 4-hour wedding at $250/hr", () => {
    expect(estimate("weddings", 4).total).toBe(1000);
  });
  it("prices a 3-hour corporate event at $275/hr", () => {
    expect(estimate("corporate", 3).total).toBe(825);
  });
  it("prices a 2-hour university club event at $175/hr", () => {
    expect(estimate("university", 2).total).toBe(350);
  });
  it("prices a 5-hour private event at $200/hr", () => {
    expect(estimate("private", 5).total).toBe(1000);
  });
});
