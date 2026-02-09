import { z } from "zod";
import { createHash } from "crypto";

export const textTransformSchemas = {
  text_transform: z.object({
    text: z.string().describe("The input text to transform"),
    operation: z
      .enum([
        "uppercase",
        "lowercase",
        "title_case",
        "camel_case",
        "snake_case",
        "kebab_case",
        "reverse",
        "trim",
        "slug",
      ])
      .describe("The transformation to apply"),
  }),

  text_hash: z.object({
    text: z.string().describe("The text to hash"),
    algorithm: z
      .enum(["md5", "sha1", "sha256", "sha512"])
      .default("sha256")
      .describe("Hash algorithm to use"),
  }),

  text_stats: z.object({
    text: z.string().describe("The text to analyze"),
  }),

  text_encode: z.object({
    text: z.string().describe("The text to encode/decode"),
    operation: z
      .enum(["base64_encode", "base64_decode", "url_encode", "url_decode"])
      .describe("Encoding operation"),
  }),
};

function toTitleCase(str: string): string {
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
  );
}

function toCamelCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[A-Z]/, (chr) => chr.toLowerCase());
}

function toSnakeCase(str: string): string {
  return str
    .replace(/([A-Z])/g, "_$1")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

function toKebabCase(str: string): string {
  return str
    .replace(/([A-Z])/g, "-$1")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function textTransform(text: string, operation: string): string {
  switch (operation) {
    case "uppercase":
      return text.toUpperCase();
    case "lowercase":
      return text.toLowerCase();
    case "title_case":
      return toTitleCase(text);
    case "camel_case":
      return toCamelCase(text);
    case "snake_case":
      return toSnakeCase(text);
    case "kebab_case":
      return toKebabCase(text);
    case "reverse":
      return text.split("").reverse().join("");
    case "trim":
      return text.trim();
    case "slug":
      return toSlug(text);
    default:
      throw new Error(`Unknown operation: ${operation}`);
  }
}

export function textHash(text: string, algorithm: string): string {
  return createHash(algorithm).update(text).digest("hex");
}

export function textStats(text: string): Record<string, number | string> {
  const chars = text.length;
  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  const lines = text === "" ? 0 : text.split("\n").length;
  const sentences = text.trim() === "" ? 0 : text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  const paragraphs =
    text.trim() === ""
      ? 0
      : text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;

  const charFreq: Record<string, number> = {};
  for (const ch of text.toLowerCase()) {
    if (/[a-z]/.test(ch)) {
      charFreq[ch] = (charFreq[ch] || 0) + 1;
    }
  }
  const mostFrequent = Object.entries(charFreq).sort((a, b) => b[1] - a[1])[0];

  return {
    characters: chars,
    words,
    lines,
    sentences,
    paragraphs,
    most_frequent_letter: mostFrequent ? mostFrequent[0] : "N/A",
    most_frequent_count: mostFrequent ? mostFrequent[1] : 0,
    avg_word_length:
      words > 0
        ? Math.round(
            (text
              .trim()
              .split(/\s+/)
              .reduce((sum, w) => sum + w.length, 0) /
              words) *
              100
          ) / 100
        : 0,
  };
}

export function textEncode(text: string, operation: string): string {
  switch (operation) {
    case "base64_encode":
      return Buffer.from(text).toString("base64");
    case "base64_decode":
      return Buffer.from(text, "base64").toString("utf-8");
    case "url_encode":
      return encodeURIComponent(text);
    case "url_decode":
      return decodeURIComponent(text);
    default:
      throw new Error(`Unknown encoding operation: ${operation}`);
  }
}
