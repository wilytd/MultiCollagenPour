import { z } from "zod";

export const codeAnalysisSchemas = {
  analyze_code: z.object({
    code: z.string().describe("Source code to analyze"),
    language: z
      .enum(["javascript", "typescript", "python", "json", "unknown"])
      .default("unknown")
      .describe("Programming language of the code"),
  }),

  json_validate: z.object({
    input: z.string().describe("JSON string to validate"),
    schema: z
      .string()
      .optional()
      .describe("Optional JSON Schema to validate against (as JSON string)"),
  }),

  regex_test: z.object({
    pattern: z.string().describe("Regular expression pattern"),
    test_string: z.string().describe("String to test against"),
    flags: z.string().default("g").describe("Regex flags (default: g)"),
  }),

  diff_strings: z.object({
    original: z.string().describe("Original text"),
    modified: z.string().describe("Modified text"),
  }),
};

interface CodeMetrics {
  total_lines: number;
  code_lines: number;
  blank_lines: number;
  comment_lines: number;
  functions: string[];
  classes: string[];
  imports: string[];
  complexity_estimate: string;
  issues: string[];
}

function detectCommentStyle(
  language: string
): { single: string; blockStart: string; blockEnd: string } {
  switch (language) {
    case "python":
      return { single: "#", blockStart: '"""', blockEnd: '"""' };
    default:
      return { single: "//", blockStart: "/*", blockEnd: "*/" };
  }
}

export function analyzeCode(code: string, language: string): CodeMetrics {
  const lines = code.split("\n");
  const commentStyle = detectCommentStyle(language);

  let blankLines = 0;
  let commentLines = 0;
  let inBlockComment = false;
  const functions: string[] = [];
  const classes: string[] = [];
  const imports: string[] = [];
  const issues: string[] = [];

  let nestingDepth = 0;
  let maxNesting = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    // Blank line
    if (trimmed === "") {
      blankLines++;
      continue;
    }

    // Block comments
    if (inBlockComment) {
      commentLines++;
      if (trimmed.includes(commentStyle.blockEnd)) {
        inBlockComment = false;
      }
      continue;
    }

    if (trimmed.startsWith(commentStyle.blockStart)) {
      commentLines++;
      if (!trimmed.endsWith(commentStyle.blockEnd) || trimmed === commentStyle.blockStart) {
        inBlockComment = true;
      }
      continue;
    }

    // Single-line comments
    if (trimmed.startsWith(commentStyle.single)) {
      commentLines++;
      continue;
    }

    // Detect functions
    const jsFuncMatch = trimmed.match(
      /(?:function\s+(\w+)|(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(|(\w+)\s*\([^)]*\)\s*\{)/
    );
    if (jsFuncMatch) {
      const name = jsFuncMatch[1] || jsFuncMatch[2] || jsFuncMatch[3];
      if (name && !["if", "for", "while", "switch", "catch"].includes(name)) {
        functions.push(name);
      }
    }

    const pyFuncMatch = trimmed.match(/^(?:async\s+)?def\s+(\w+)/);
    if (pyFuncMatch) {
      functions.push(pyFuncMatch[1]);
    }

    // Detect classes
    const classMatch = trimmed.match(/^(?:export\s+)?class\s+(\w+)/);
    if (classMatch) {
      classes.push(classMatch[1]);
    }

    const pyClassMatch = trimmed.match(/^class\s+(\w+)/);
    if (pyClassMatch && !classes.includes(pyClassMatch[1])) {
      classes.push(pyClassMatch[1]);
    }

    // Detect imports
    if (
      trimmed.startsWith("import ") ||
      trimmed.startsWith("from ") ||
      trimmed.match(/require\(/)
    ) {
      imports.push(trimmed);
    }

    // Nesting depth tracking
    const opens = (trimmed.match(/[{(]/g) || []).length;
    const closes = (trimmed.match(/[})]/g) || []).length;
    nestingDepth += opens - closes;
    if (nestingDepth > maxNesting) maxNesting = nestingDepth;

    // Simple issue detection
    if (trimmed.includes("eval(")) {
      issues.push(`Line contains eval() - potential security risk`);
    }
    if (trimmed.includes("TODO") || trimmed.includes("FIXME") || trimmed.includes("HACK")) {
      issues.push(`Line contains TODO/FIXME/HACK: ${trimmed.substring(0, 80)}`);
    }
    if (line.length > 120) {
      issues.push(`Long line (${line.length} chars): ${trimmed.substring(0, 60)}...`);
    }
    if (trimmed.includes("console.log")) {
      issues.push(`Debug logging found: ${trimmed.substring(0, 80)}`);
    }
    if (trimmed.includes("any") && language === "typescript") {
      if (trimmed.match(/:\s*any\b/)) {
        issues.push(`TypeScript 'any' type usage: ${trimmed.substring(0, 80)}`);
      }
    }
  }

  const codeLines = lines.length - blankLines - commentLines;

  let complexity: string;
  if (maxNesting <= 2 && functions.length <= 3) complexity = "low";
  else if (maxNesting <= 4 && functions.length <= 10) complexity = "moderate";
  else if (maxNesting <= 6) complexity = "high";
  else complexity = "very high";

  return {
    total_lines: lines.length,
    code_lines: codeLines,
    blank_lines: blankLines,
    comment_lines: commentLines,
    functions,
    classes,
    imports,
    complexity_estimate: complexity,
    issues,
  };
}

export function jsonValidate(
  input: string,
  schema?: string
): { valid: boolean; parsed?: unknown; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (e) {
    return {
      valid: false,
      error: `Invalid JSON: ${e instanceof Error ? e.message : String(e)}`,
    };
  }

  if (schema) {
    try {
      const schemaObj = JSON.parse(schema);
      // Basic JSON Schema validation (type checking)
      const errors = validateAgainstSchema(parsed, schemaObj, "root");
      if (errors.length > 0) {
        return { valid: false, parsed, error: errors.join("; ") };
      }
    } catch (e) {
      return {
        valid: false,
        parsed,
        error: `Invalid schema: ${e instanceof Error ? e.message : String(e)}`,
      };
    }
  }

  return { valid: true, parsed };
}

function validateAgainstSchema(
  value: unknown,
  schema: Record<string, unknown>,
  path: string
): string[] {
  const errors: string[] = [];

  if (schema.type) {
    const actualType = Array.isArray(value) ? "array" : typeof value === "object" && value !== null ? "object" : typeof value;
    if (schema.type !== actualType) {
      errors.push(`${path}: expected type '${schema.type}', got '${actualType}'`);
      return errors;
    }
  }

  if (schema.type === "object" && schema.required && typeof value === "object" && value !== null) {
    const required = schema.required as string[];
    const obj = value as Record<string, unknown>;
    for (const key of required) {
      if (!(key in obj)) {
        errors.push(`${path}: missing required property '${key}'`);
      }
    }
  }

  if (schema.type === "object" && schema.properties && typeof value === "object" && value !== null) {
    const props = schema.properties as Record<string, Record<string, unknown>>;
    const obj = value as Record<string, unknown>;
    for (const [key, propSchema] of Object.entries(props)) {
      if (key in obj) {
        errors.push(...validateAgainstSchema(obj[key], propSchema, `${path}.${key}`));
      }
    }
  }

  if (schema.minimum !== undefined && typeof value === "number") {
    if (value < (schema.minimum as number)) {
      errors.push(`${path}: value ${value} is less than minimum ${schema.minimum}`);
    }
  }

  if (schema.maxLength !== undefined && typeof value === "string") {
    if (value.length > (schema.maxLength as number)) {
      errors.push(`${path}: string length ${value.length} exceeds maxLength ${schema.maxLength}`);
    }
  }

  return errors;
}

export function regexTest(
  pattern: string,
  testString: string,
  flags: string
): { matches: RegExpMatchArray[] | null; count: number; valid: boolean; error?: string } {
  try {
    const regex = new RegExp(pattern, flags);
    const matches: RegExpMatchArray[] = [];
    let match: RegExpExecArray | null;

    if (flags.includes("g")) {
      while ((match = regex.exec(testString)) !== null) {
        matches.push(match);
        if (!regex.global) break;
      }
    } else {
      match = regex.exec(testString);
      if (match) matches.push(match);
    }

    return { matches: matches.length > 0 ? matches : null, count: matches.length, valid: true };
  } catch (e) {
    return {
      matches: null,
      count: 0,
      valid: false,
      error: `Invalid regex: ${e instanceof Error ? e.message : String(e)}`,
    };
  }
}

export function diffStrings(
  original: string,
  modified: string
): { hunks: string[]; additions: number; deletions: number; unchanged: number } {
  const origLines = original.split("\n");
  const modLines = modified.split("\n");

  const hunks: string[] = [];
  let additions = 0;
  let deletions = 0;
  let unchanged = 0;

  const maxLen = Math.max(origLines.length, modLines.length);

  for (let i = 0; i < maxLen; i++) {
    const origLine = i < origLines.length ? origLines[i] : undefined;
    const modLine = i < modLines.length ? modLines[i] : undefined;

    if (origLine === modLine) {
      hunks.push(`  ${origLine}`);
      unchanged++;
    } else {
      if (origLine !== undefined) {
        hunks.push(`- ${origLine}`);
        deletions++;
      }
      if (modLine !== undefined) {
        hunks.push(`+ ${modLine}`);
        additions++;
      }
    }
  }

  return { hunks, additions, deletions, unchanged };
}
