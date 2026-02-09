import { z } from "zod";

export const generatorSchemas = {
  generate_schema: z.object({
    value: z.string().describe("JSON string to infer a JSON Schema from"),
  }),

  markdown_table: z.object({
    headers: z.array(z.string()).min(1).describe("Column headers"),
    rows: z
      .array(z.array(z.string()))
      .describe("Table rows, each an array of cell values"),
    alignment: z
      .enum(["left", "center", "right"])
      .default("left")
      .describe("Column alignment"),
  }),

  lorem_ipsum: z.object({
    count: z.number().int().min(1).max(100).default(3).describe("Number of units to generate"),
    unit: z.enum(["words", "sentences", "paragraphs"]).default("paragraphs").describe("Unit of text"),
  }),

  tree_structure: z.object({
    input: z.string().describe("JSON string representing a nested object to render as a tree"),
  }),
};

export function generateSchema(value: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch (e) {
    throw new Error(`Invalid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }

  return inferSchema(parsed);
}

function inferSchema(value: unknown): Record<string, unknown> {
  if (value === null) {
    return { type: "null" };
  }

  if (Array.isArray(value)) {
    const schema: Record<string, unknown> = { type: "array" };
    if (value.length > 0) {
      schema.items = inferSchema(value[0]);
    }
    return schema;
  }

  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const properties: Record<string, unknown> = {};
    const required: string[] = [];

    for (const [key, val] of Object.entries(obj)) {
      properties[key] = inferSchema(val);
      required.push(key);
    }

    return {
      type: "object",
      properties,
      required,
    };
  }

  if (typeof value === "number") {
    return Number.isInteger(value) ? { type: "integer" } : { type: "number" };
  }

  if (typeof value === "boolean") {
    return { type: "boolean" };
  }

  if (typeof value === "string") {
    // Try to detect common string formats
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
      return { type: "string", format: "date-time" };
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return { type: "string", format: "date" };
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return { type: "string", format: "email" };
    }
    if (/^https?:\/\//.test(value)) {
      return { type: "string", format: "uri" };
    }
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)) {
      return { type: "string", format: "uuid" };
    }
    return { type: "string" };
  }

  return { type: "string" };
}

export function markdownTable(
  headers: string[],
  rows: string[][],
  alignment: string
): string {
  const colCount = headers.length;

  // Pad rows to match header count
  const normalizedRows = rows.map((row) => {
    const padded = [...row];
    while (padded.length < colCount) padded.push("");
    return padded.slice(0, colCount);
  });

  // Calculate column widths
  const widths = headers.map((h, i) =>
    Math.max(
      h.length,
      ...normalizedRows.map((r) => r[i].length),
      3 // minimum width for separator
    )
  );

  // Build alignment markers
  const alignSep = widths.map((w) => {
    switch (alignment) {
      case "center":
        return ":" + "-".repeat(w - 2) + ":";
      case "right":
        return "-".repeat(w - 1) + ":";
      default:
        return "-".repeat(w);
    }
  });

  // Pad cells
  const pad = (text: string, width: number): string => {
    switch (alignment) {
      case "center": {
        const total = width - text.length;
        const left = Math.floor(total / 2);
        return " ".repeat(left) + text + " ".repeat(total - left);
      }
      case "right":
        return text.padStart(width);
      default:
        return text.padEnd(width);
    }
  };

  const headerLine = "| " + headers.map((h, i) => pad(h, widths[i])).join(" | ") + " |";
  const sepLine = "| " + alignSep.join(" | ") + " |";
  const rowLines = normalizedRows.map(
    (row) => "| " + row.map((cell, i) => pad(cell, widths[i])).join(" | ") + " |"
  );

  return [headerLine, sepLine, ...rowLines].join("\n");
}

const LOREM_WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
  "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum",
];

export function loremIpsum(count: number, unit: string): string {
  const pickWords = (n: number): string[] => {
    const words: string[] = [];
    for (let i = 0; i < n; i++) {
      words.push(LOREM_WORDS[i % LOREM_WORDS.length]);
    }
    return words;
  };

  const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

  switch (unit) {
    case "words":
      return pickWords(count).join(" ");

    case "sentences": {
      const sentences: string[] = [];
      for (let i = 0; i < count; i++) {
        const wordCount = 8 + (i % 7); // vary sentence length
        const words = pickWords(wordCount);
        words[0] = capitalize(words[0]);
        sentences.push(words.join(" ") + ".");
      }
      return sentences.join(" ");
    }

    case "paragraphs": {
      const paragraphs: string[] = [];
      for (let i = 0; i < count; i++) {
        const sentenceCount = 3 + (i % 4);
        const sentences: string[] = [];
        for (let j = 0; j < sentenceCount; j++) {
          const wordCount = 8 + ((i + j) % 7);
          const words = pickWords(wordCount);
          words[0] = capitalize(words[0]);
          sentences.push(words.join(" ") + ".");
        }
        paragraphs.push(sentences.join(" "));
      }
      return paragraphs.join("\n\n");
    }

    default:
      throw new Error(`Unknown unit: ${unit}`);
  }
}

export function treeStructure(input: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (e) {
    throw new Error(`Invalid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }

  const lines: string[] = [];

  function render(value: unknown, prefix: string): void {
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      const entries = Object.entries(value as Record<string, unknown>);
      entries.forEach(([key, val], idx) => {
        const last = idx === entries.length - 1;
        const connector = last ? "└── " : "├── ";
        const childPrefix = last ? "    " : "│   ";

        if (typeof val === "object" && val !== null) {
          lines.push(prefix + connector + key + "/");
          render(val, prefix + childPrefix);
        } else {
          lines.push(prefix + connector + key + ": " + String(val));
        }
      });
    } else if (Array.isArray(value)) {
      value.forEach((item, idx) => {
        const last = idx === value.length - 1;
        const connector = last ? "└── " : "├── ";
        const childPrefix = last ? "    " : "│   ";

        if (typeof item === "object" && item !== null) {
          lines.push(prefix + connector + `[${idx}]/`);
          render(item, prefix + childPrefix);
        } else {
          lines.push(prefix + connector + `[${idx}]: ${String(item)}`);
        }
      });
    }
  }

  render(parsed, "");
  return lines.join("\n");
}
