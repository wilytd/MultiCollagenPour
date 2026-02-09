import { describe, it, expect } from "vitest";
import { mathStats, generateUUIDs, dateUtils, randomGenerate } from "./data-utils.js";

describe("mathStats", () => {
  it("calculates basic stats for simple array", () => {
    const result = mathStats([1, 2, 3, 4, 5]);
    expect(result.count).toBe(5);
    expect(result.sum).toBe(15);
    expect(result.mean).toBe(3);
    expect(result.median).toBe(3);
    expect(result.min).toBe(1);
    expect(result.max).toBe(5);
    expect(result.range).toBe(4);
  });

  it("calculates median for even-length array", () => {
    const result = mathStats([1, 2, 3, 4]);
    expect(result.median).toBe(2.5);
  });

  it("finds mode", () => {
    const result = mathStats([1, 2, 2, 3, 3, 3]);
    expect(result.mode).toEqual([3]);
  });

  it("returns empty mode when all unique", () => {
    const result = mathStats([1, 2, 3, 4, 5]);
    expect(result.mode).toEqual([]);
  });

  it("handles multiple modes", () => {
    const result = mathStats([1, 1, 2, 2, 3]);
    expect(result.mode).toContain(1);
    expect(result.mode).toContain(2);
    expect(result.mode).toHaveLength(2);
  });

  it("calculates variance and standard deviation", () => {
    const result = mathStats([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(result.variance).toBe(4);
    expect(result.std_deviation).toBe(2);
  });

  it("calculates percentiles", () => {
    const result = mathStats([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(result.percentile_25).toBe(3.25);
    expect(result.percentile_75).toBe(7.75);
    expect(result.iqr).toBe(4.5);
  });

  it("handles single element array", () => {
    const result = mathStats([42]);
    expect(result.count).toBe(1);
    expect(result.sum).toBe(42);
    expect(result.mean).toBe(42);
    expect(result.median).toBe(42);
    expect(result.variance).toBe(0);
    expect(result.std_deviation).toBe(0);
  });

  it("handles negative numbers", () => {
    const result = mathStats([-5, -3, -1, 0, 2]);
    expect(result.min).toBe(-5);
    expect(result.max).toBe(2);
    expect(result.sum).toBe(-7);
  });

  it("handles floating point numbers", () => {
    const result = mathStats([0.1, 0.2, 0.3]);
    expect(result.sum).toBeCloseTo(0.6, 5);
    expect(result.mean).toBeCloseTo(0.2, 5);
  });

  it("handles large arrays", () => {
    const nums = Array.from({ length: 10000 }, (_, i) => i + 1);
    const result = mathStats(nums);
    expect(result.count).toBe(10000);
    expect(result.sum).toBe(50005000);
    expect(result.mean).toBe(5000.5);
  });
});

describe("generateUUIDs", () => {
  it("generates the requested count", () => {
    expect(generateUUIDs(1)).toHaveLength(1);
    expect(generateUUIDs(5)).toHaveLength(5);
    expect(generateUUIDs(10)).toHaveLength(10);
  });

  it("generates valid v4 UUID format", () => {
    const uuids = generateUUIDs(10);
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    for (const uuid of uuids) {
      expect(uuid).toMatch(uuidRegex);
    }
  });

  it("generates unique UUIDs", () => {
    const uuids = generateUUIDs(100);
    const unique = new Set(uuids);
    expect(unique.size).toBe(100);
  });
});

describe("dateUtils", () => {
  it("returns current time in ISO format", () => {
    const result = dateUtils("now", undefined, undefined, undefined, undefined, "iso");
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("returns current time as unix timestamp", () => {
    const result = dateUtils("now", undefined, undefined, undefined, undefined, "unix");
    expect(Number(result)).toBeGreaterThan(1700000000);
  });

  it("parses ISO date", () => {
    const result = dateUtils("parse", "2024-01-15T12:00:00Z", undefined, undefined, undefined, "iso");
    expect(result).toContain("2024-01-15");
  });

  it("formats date as human readable", () => {
    const result = dateUtils("format", "2024-06-15T14:30:00Z", undefined, undefined, undefined, "human");
    expect(result).toContain("2024");
    expect(result).toContain("June");
  });

  it("formats date as date only", () => {
    const result = dateUtils("format", "2024-06-15T14:30:00Z", undefined, undefined, undefined, "date");
    expect(result).toBe("2024-06-15");
  });

  it("calculates date diff", () => {
    const result = JSON.parse(
      dateUtils("diff", "2024-01-01T00:00:00Z", "2024-01-02T00:00:00Z")
    );
    expect(result.days).toBe(1);
    expect(result.hours).toBe(24);
  });

  it("adds days to date", () => {
    const result = dateUtils(
      "add",
      "2024-01-01T00:00:00Z",
      undefined,
      10,
      "days",
      "date"
    );
    expect(result).toBe("2024-01-11");
  });

  it("adds hours to date", () => {
    const result = dateUtils(
      "add",
      "2024-01-01T00:00:00Z",
      undefined,
      5,
      "hours",
      "iso"
    );
    expect(result).toContain("05:00:00");
  });

  it("throws on parse without date", () => {
    expect(() => dateUtils("parse")).toThrow("'date' parameter required");
  });

  it("throws on diff without both dates", () => {
    expect(() => dateUtils("diff", "2024-01-01")).toThrow(
      "'date' and 'date2' parameters required"
    );
  });

  it("throws on add without amount", () => {
    expect(() => dateUtils("add", "2024-01-01")).toThrow("'amount' parameter required");
  });

  it("throws on invalid date string", () => {
    expect(() => dateUtils("parse", "not-a-date")).toThrow("Cannot parse date");
  });

  it("throws on unknown operation", () => {
    expect(() => dateUtils("invalid_op")).toThrow("Unknown date operation");
  });
});

describe("randomGenerate", () => {
  it("generates integers in range", () => {
    const results = randomGenerate("integer", 100, { min: 1, max: 10 }) as number[];
    for (const r of results) {
      expect(r).toBeGreaterThanOrEqual(1);
      expect(r).toBeLessThanOrEqual(10);
      expect(Number.isInteger(r)).toBe(true);
    }
  });

  it("generates floats in range", () => {
    const results = randomGenerate("float", 100, { min: 0, max: 1 }) as number[];
    for (const r of results) {
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(1);
    }
  });

  it("generates strings of specified length", () => {
    const results = randomGenerate("string", 5, { length: 20 }) as string[];
    for (const r of results) {
      expect(r).toHaveLength(20);
      expect(r).toMatch(/^[a-zA-Z0-9]+$/);
    }
  });

  it("generates hex strings of specified length", () => {
    const results = randomGenerate("hex", 5, { length: 16 }) as string[];
    for (const r of results) {
      expect(r).toHaveLength(16);
      expect(r).toMatch(/^[0-9a-f]+$/);
    }
  });

  it("picks from choices", () => {
    const choices = ["red", "green", "blue"];
    const results = randomGenerate("choice", 50, { choices }) as string[];
    for (const r of results) {
      expect(choices).toContain(r);
    }
    // Should have some variety in 50 picks
    const unique = new Set(results);
    expect(unique.size).toBeGreaterThan(1);
  });

  it("generates correct count", () => {
    expect(randomGenerate("integer", 1, {})).toHaveLength(1);
    expect(randomGenerate("integer", 10, {})).toHaveLength(10);
    expect(randomGenerate("integer", 50, {})).toHaveLength(50);
  });

  it("throws on choice without choices array", () => {
    expect(() => randomGenerate("choice", 1, {})).toThrow("'choices' array required");
  });

  it("throws on unknown type", () => {
    expect(() => randomGenerate("unknown", 1, {})).toThrow("Unknown random type");
  });

  it("uses default min/max for integer", () => {
    const results = randomGenerate("integer", 100, {}) as number[];
    for (const r of results) {
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(100);
    }
  });

  it("uses default length for string", () => {
    const results = randomGenerate("string", 1, {}) as string[];
    expect(results[0]).toHaveLength(16); // default length
  });
});
