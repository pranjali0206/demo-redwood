import { describe, expect, it } from "vitest";
import {
  calculate,
  checkParcel,
  formatCount,
  formatPct,
  growthShare,
  landGrowthPct,
  timberCuftFor,
} from "./redwoodCalculator.logic";

describe("Double Growth calculator", () => {
  it.each([
    { sqft: 6000, trees: 60, cuft: 4800 },
    { sqft: 12000, trees: 120, cuft: 9600 },
    { sqft: 43560, trees: 435, cuft: 34800 },
  ])("$sqft sq ft gives $trees trees and $cuft cu ft", ({ sqft, trees, cuft }) => {
    const r = calculate(sqft);
    expect(r.trees).toBe(trees);
    expect(r.timberCuft).toBe(cuft);
    expect(formatPct(r.landGrowth)).toBe("+181%");
  });

  it("shows no money figures", () => {
    const r = calculate(6000) as Record<string, unknown>;
    expect(r).not.toHaveProperty("timberValue");
    expect(r.series).toEqual(expect.not.arrayContaining([expect.objectContaining({ timber: expect.anything() })]));
  });

  it("rejects parcels under 6,000 sq ft", () => {
    expect(checkParcel(5999)).toEqual({ ok: false, error: "Minimum parcel is 6,000 sq ft" });
    expect(checkParcel(null).ok).toBe(false);
    expect(checkParcel(Number.NaN).ok).toBe(false);
    expect(checkParcel(6000)).toEqual({ ok: true, sqft: 6000 });
  });

  it("caps parcels at 10,00,000 sq ft", () => {
    expect(checkParcel(5_000_000)).toEqual({ ok: true, sqft: 1_000_000 });
  });

  it("follows the S-curve from 0 to 1", () => {
    expect(growthShare(0)).toBe(0);
    expect(growthShare(12)).toBeCloseTo(1, 12);
    expect(growthShare(7)).toBeGreaterThan(0.5);
  });

  it("matches the year-7 tooltip for 6,000 sq ft", () => {
    expect(formatPct(landGrowthPct(7))).toBe("+83%");
    expect(calculate(6000).series[12].cuft).toBeCloseTo(timberCuftFor(6000), 6);
  });

  it("formats in the Indian system", () => {
    expect(formatCount(34800)).toBe("34,800");
    expect(formatCount(1_000_000)).toBe("10,00,000");
  });
});
