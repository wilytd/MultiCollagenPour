import { z } from "zod";

export const dataUtilSchemas = {
  math_stats: z.object({
    numbers: z.array(z.number()).min(1).describe("Array of numbers to analyze"),
  }),

  uuid_generate: z.object({
    count: z.number().int().min(1).max(100).default(1).describe("Number of UUIDs to generate"),
    version: z.enum(["v4"]).default("v4").describe("UUID version"),
  }),

  date_utils: z.object({
    operation: z
      .enum(["now", "parse", "format", "diff", "add"])
      .describe("Date operation to perform"),
    date: z.string().optional().describe("Date string (ISO 8601)"),
    date2: z.string().optional().describe("Second date for diff operations"),
    amount: z.number().optional().describe("Amount to add (for add operation)"),
    unit: z
      .enum(["days", "hours", "minutes", "seconds"])
      .optional()
      .describe("Unit for add operation"),
    format: z
      .string()
      .optional()
      .describe("Output format: 'iso', 'unix', 'human', 'date', 'time'"),
  }),

  random_generate: z.object({
    type: z
      .enum(["integer", "float", "string", "hex", "choice"])
      .describe("Type of random value to generate"),
    min: z.number().optional().describe("Minimum value (for number types)"),
    max: z.number().optional().describe("Maximum value (for number types)"),
    length: z.number().int().min(1).max(1024).optional().describe("Length (for string/hex types)"),
    choices: z
      .array(z.string())
      .optional()
      .describe("Array of choices (for choice type)"),
    count: z.number().int().min(1).max(100).default(1).describe("Number of values to generate"),
  }),
};

export interface StatsResult {
  count: number;
  sum: number;
  mean: number;
  median: number;
  mode: number[];
  min: number;
  max: number;
  range: number;
  variance: number;
  std_deviation: number;
  percentile_25: number;
  percentile_75: number;
  iqr: number;
}

export function mathStats(numbers: number[]): StatsResult {
  const sorted = [...numbers].sort((a, b) => a - b);
  const count = numbers.length;
  const sum = numbers.reduce((s, n) => s + n, 0);
  const mean = sum / count;

  // Median
  const mid = Math.floor(count / 2);
  const median =
    count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  // Mode
  const freq: Record<number, number> = {};
  let maxFreq = 0;
  for (const n of numbers) {
    freq[n] = (freq[n] || 0) + 1;
    if (freq[n] > maxFreq) maxFreq = freq[n];
  }
  const mode =
    maxFreq > 1
      ? Object.entries(freq)
          .filter(([, f]) => f === maxFreq)
          .map(([n]) => Number(n))
      : [];

  // Variance and standard deviation
  const variance =
    numbers.reduce((sum, n) => sum + Math.pow(n - mean, 2), 0) / count;
  const stdDeviation = Math.sqrt(variance);

  // Percentiles
  const percentile = (p: number): number => {
    const index = (p / 100) * (count - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    if (lower === upper) return sorted[lower];
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
  };

  const p25 = percentile(25);
  const p75 = percentile(75);

  return {
    count,
    sum: Math.round(sum * 1e10) / 1e10,
    mean: Math.round(mean * 1e10) / 1e10,
    median,
    mode,
    min: sorted[0],
    max: sorted[count - 1],
    range: sorted[count - 1] - sorted[0],
    variance: Math.round(variance * 1e10) / 1e10,
    std_deviation: Math.round(stdDeviation * 1e10) / 1e10,
    percentile_25: p25,
    percentile_75: p75,
    iqr: p75 - p25,
  };
}

export function generateUUIDs(count: number): string[] {
  const uuids: string[] = [];
  for (let i = 0; i < count; i++) {
    uuids.push(crypto.randomUUID());
  }
  return uuids;
}

export function dateUtils(
  operation: string,
  date?: string,
  date2?: string,
  amount?: number,
  unit?: string,
  format?: string
): string {
  const formatDate = (d: Date, fmt?: string): string => {
    switch (fmt) {
      case "unix":
        return String(Math.floor(d.getTime() / 1000));
      case "human":
        return d.toLocaleString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      case "date":
        return d.toISOString().split("T")[0];
      case "time":
        return d.toISOString().split("T")[1].replace("Z", "");
      case "iso":
      default:
        return d.toISOString();
    }
  };

  switch (operation) {
    case "now":
      return formatDate(new Date(), format);

    case "parse": {
      if (!date) throw new Error("'date' parameter required for parse operation");
      const parsed = new Date(date);
      if (isNaN(parsed.getTime())) throw new Error(`Cannot parse date: ${date}`);
      return formatDate(parsed, format);
    }

    case "format": {
      if (!date) throw new Error("'date' parameter required for format operation");
      const d = new Date(date);
      if (isNaN(d.getTime())) throw new Error(`Cannot parse date: ${date}`);
      return formatDate(d, format || "human");
    }

    case "diff": {
      if (!date || !date2)
        throw new Error("'date' and 'date2' parameters required for diff operation");
      const d1 = new Date(date);
      const d2 = new Date(date2);
      if (isNaN(d1.getTime()) || isNaN(d2.getTime()))
        throw new Error("Cannot parse one or both dates");
      const diffMs = Math.abs(d2.getTime() - d1.getTime());
      return JSON.stringify({
        milliseconds: diffMs,
        seconds: Math.floor(diffMs / 1000),
        minutes: Math.floor(diffMs / 60000),
        hours: Math.floor(diffMs / 3600000),
        days: Math.floor(diffMs / 86400000),
      });
    }

    case "add": {
      if (!date) throw new Error("'date' parameter required for add operation");
      if (amount === undefined) throw new Error("'amount' parameter required for add operation");
      if (!unit) throw new Error("'unit' parameter required for add operation");
      const d = new Date(date);
      if (isNaN(d.getTime())) throw new Error(`Cannot parse date: ${date}`);
      const ms = {
        days: 86400000,
        hours: 3600000,
        minutes: 60000,
        seconds: 1000,
      }[unit];
      if (!ms) throw new Error(`Unknown unit: ${unit}`);
      return formatDate(new Date(d.getTime() + amount * ms), format);
    }

    default:
      throw new Error(`Unknown date operation: ${operation}`);
  }
}

export function randomGenerate(
  type: string,
  count: number,
  options: { min?: number; max?: number; length?: number; choices?: string[] }
): (string | number)[] {
  const results: (string | number)[] = [];

  for (let i = 0; i < count; i++) {
    switch (type) {
      case "integer": {
        const min = options.min ?? 0;
        const max = options.max ?? 100;
        results.push(Math.floor(Math.random() * (max - min + 1)) + min);
        break;
      }
      case "float": {
        const min = options.min ?? 0;
        const max = options.max ?? 1;
        results.push(Math.round((Math.random() * (max - min) + min) * 1e10) / 1e10);
        break;
      }
      case "string": {
        const len = options.length ?? 16;
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let str = "";
        for (let j = 0; j < len; j++) {
          str += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        results.push(str);
        break;
      }
      case "hex": {
        const len = options.length ?? 32;
        let hex = "";
        for (let j = 0; j < len; j++) {
          hex += Math.floor(Math.random() * 16).toString(16);
        }
        results.push(hex);
        break;
      }
      case "choice": {
        if (!options.choices || options.choices.length === 0) {
          throw new Error("'choices' array required for choice type");
        }
        results.push(
          options.choices[Math.floor(Math.random() * options.choices.length)]
        );
        break;
      }
      default:
        throw new Error(`Unknown random type: ${type}`);
    }
  }

  return results;
}
