import { describe, expect, it } from "vitest";
import { calculateScore } from "../src/lib/score";
import type { Severity } from "../src/lib/types";

function issues(severity: Severity, count: number) {
  return Array.from({ length: count }, () => ({ severity }));
}

// Boundary value analysis: test at the edges of the 0 to 100 range.
describe("calculateScore", () => {
  it("is 100 when nothing fails", () => {
    expect(calculateScore([])).toBe(100);
  });

  it("is 99 after one minor rule", () => {
    expect(calculateScore(issues("minor", 1))).toBe(99);
  });

  it("is 1 when 99 points are lost", () => {
    expect(calculateScore(issues("minor", 99))).toBe(1);
  });

  it("is 0 when exactly 100 points are lost", () => {
    expect(calculateScore(issues("critical", 10))).toBe(0);
  });

  it("stays 0 when more than 100 points are lost", () => {
    expect(calculateScore(issues("critical", 11))).toBe(0);
  });

  it("uses the right points for each severity", () => {
    expect(calculateScore(issues("critical", 1))).toBe(90);
    expect(calculateScore(issues("serious", 1))).toBe(94);
    expect(calculateScore(issues("moderate", 1))).toBe(97);
    expect(calculateScore(issues("minor", 1))).toBe(99);
  });
});
