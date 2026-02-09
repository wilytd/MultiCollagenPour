import { z } from "zod";
import { textTransform, textHash } from "./text-transform.js";
import { jsonValidate } from "./code-analysis.js";
import { mathStats } from "./data-utils.js";

export const selfReflectionSchemas = {
  server_info: z.object({}),

  tool_catalog: z.object({
    category: z
      .enum(["all", "text", "code", "data", "meta"])
      .default("all")
      .describe("Filter tools by category"),
  }),

  capability_test: z.object({
    tool_name: z.string().describe("Name of the tool to self-test"),
  }),
};

interface ToolUsageRecord {
  tool: string;
  calls: number;
  errors: number;
  lastCalled?: string;
}

// In-memory usage tracking
const usageStore: Map<string, ToolUsageRecord> = new Map();

export function recordToolUsage(tool: string, success: boolean): void {
  const record = usageStore.get(tool) || { tool, calls: 0, errors: 0 };
  record.calls++;
  if (!success) record.errors++;
  record.lastCalled = new Date().toISOString();
  usageStore.set(tool, record);
}

export function getUsageStats(): ToolUsageRecord[] {
  return Array.from(usageStore.values());
}

export interface ServerInfo {
  name: string;
  version: string;
  description: string;
  capabilities: string[];
  tool_count: number;
  uptime_ms: number;
  usage_stats: ToolUsageRecord[];
}

const startTime = Date.now();

export function serverInfo(): ServerInfo {
  return {
    name: "multicollagen-mcp-server",
    version: "0.1.0",
    description:
      "A self-improving MCP server with Claude-authored and Claude-validated capabilities",
    capabilities: [
      "text_transform - Transform text between cases and formats",
      "text_hash - Generate cryptographic hashes of text",
      "text_stats - Analyze text statistics",
      "text_encode - Base64 and URL encoding/decoding",
      "analyze_code - Static code analysis",
      "json_validate - JSON validation with optional schema",
      "regex_test - Test regular expressions",
      "diff_strings - Compare two strings line by line",
      "math_stats - Statistical analysis of number sets",
      "uuid_generate - Generate UUIDs",
      "date_utils - Date parsing, formatting, and arithmetic",
      "random_generate - Generate random values of various types",
      "server_info - Server metadata and health",
      "tool_catalog - List available tools",
      "capability_test - Self-test a specific tool",
      "generate_schema - Infer JSON Schema from a JSON value",
      "markdown_table - Generate formatted Markdown tables",
      "lorem_ipsum - Generate placeholder text",
      "tree_structure - Render nested JSON as an ASCII tree",
    ],
    tool_count: 19,
    uptime_ms: Date.now() - startTime,
    usage_stats: getUsageStats(),
  };
}

interface ToolCatalogEntry {
  name: string;
  category: string;
  description: string;
  parameters: string[];
}

const TOOL_CATALOG: ToolCatalogEntry[] = [
  {
    name: "text_transform",
    category: "text",
    description: "Transform text between different cases and formats",
    parameters: ["text", "operation"],
  },
  {
    name: "text_hash",
    category: "text",
    description: "Generate cryptographic hashes",
    parameters: ["text", "algorithm"],
  },
  {
    name: "text_stats",
    category: "text",
    description: "Analyze text statistics (word count, char frequency, etc.)",
    parameters: ["text"],
  },
  {
    name: "text_encode",
    category: "text",
    description: "Base64 and URL encoding/decoding",
    parameters: ["text", "operation"],
  },
  {
    name: "analyze_code",
    category: "code",
    description: "Analyze source code for metrics and issues",
    parameters: ["code", "language"],
  },
  {
    name: "json_validate",
    category: "code",
    description: "Validate JSON with optional schema checking",
    parameters: ["input", "schema"],
  },
  {
    name: "regex_test",
    category: "code",
    description: "Test regular expressions against strings",
    parameters: ["pattern", "test_string", "flags"],
  },
  {
    name: "diff_strings",
    category: "code",
    description: "Line-by-line diff of two strings",
    parameters: ["original", "modified"],
  },
  {
    name: "math_stats",
    category: "data",
    description: "Statistical analysis of number arrays",
    parameters: ["numbers"],
  },
  {
    name: "uuid_generate",
    category: "data",
    description: "Generate UUIDs",
    parameters: ["count", "version"],
  },
  {
    name: "date_utils",
    category: "data",
    description: "Date operations: now, parse, format, diff, add",
    parameters: ["operation", "date", "date2", "amount", "unit", "format"],
  },
  {
    name: "random_generate",
    category: "data",
    description: "Generate random integers, floats, strings, hex, or choices",
    parameters: ["type", "count", "min", "max", "length", "choices"],
  },
  {
    name: "server_info",
    category: "meta",
    description: "Get server metadata, health info, and usage statistics",
    parameters: [],
  },
  {
    name: "tool_catalog",
    category: "meta",
    description: "List available tools filtered by category",
    parameters: ["category"],
  },
  {
    name: "capability_test",
    category: "meta",
    description: "Run a self-test for a specific tool",
    parameters: ["tool_name"],
  },
  {
    name: "generate_schema",
    category: "code",
    description: "Infer a JSON Schema from a JSON value",
    parameters: ["value"],
  },
  {
    name: "markdown_table",
    category: "text",
    description: "Generate a formatted Markdown table",
    parameters: ["headers", "rows", "alignment"],
  },
  {
    name: "lorem_ipsum",
    category: "text",
    description: "Generate placeholder lorem ipsum text",
    parameters: ["count", "unit"],
  },
  {
    name: "tree_structure",
    category: "data",
    description: "Render nested JSON as an ASCII tree",
    parameters: ["input"],
  },
];

export function toolCatalog(category: string): ToolCatalogEntry[] {
  if (category === "all") return TOOL_CATALOG;
  return TOOL_CATALOG.filter((t) => t.category === category);
}

// Self-test definitions for each tool
interface TestResult {
  tool: string;
  passed: number;
  failed: number;
  tests: { name: string; passed: boolean; error?: string }[];
}

export function capabilityTest(toolName: string): TestResult {
  const result: TestResult = { tool: toolName, passed: 0, failed: 0, tests: [] };

  const addTest = (name: string, fn: () => void) => {
    try {
      fn();
      result.tests.push({ name, passed: true });
      result.passed++;
    } catch (e) {
      result.tests.push({
        name,
        passed: false,
        error: e instanceof Error ? e.message : String(e),
      });
      result.failed++;
    }
  };

  const assert = (condition: boolean, msg: string) => {
    if (!condition) throw new Error(msg);
  };

  switch (toolName) {
    case "text_transform":
      addTest("uppercase works", () => {
        assert(textTransform("hello", "uppercase") === "HELLO", "Expected HELLO");
      });
      addTest("snake_case works", () => {
        assert(
          textTransform("helloWorld", "snake_case") === "hello_world",
          "Expected hello_world"
        );
      });
      addTest("reverse works", () => {
        assert(textTransform("abc", "reverse") === "cba", "Expected cba");
      });
      break;

    case "text_hash":
      addTest("sha256 produces correct length", () => {
        assert(textHash("test", "sha256").length === 64, "SHA256 should be 64 hex chars");
      });
      addTest("md5 produces correct length", () => {
        assert(textHash("test", "md5").length === 32, "MD5 should be 32 hex chars");
      });
      addTest("deterministic output", () => {
        assert(textHash("x", "sha256") === textHash("x", "sha256"), "Same input should produce same hash");
      });
      break;

    case "math_stats":
      addTest("mean calculation", () => {
        const r = mathStats([1, 2, 3, 4, 5]);
        assert(r.mean === 3, `Expected mean 3, got ${r.mean}`);
      });
      addTest("median calculation", () => {
        const r = mathStats([1, 2, 3, 4, 5]);
        assert(r.median === 3, `Expected median 3, got ${r.median}`);
      });
      addTest("handles single element", () => {
        const r = mathStats([42]);
        assert(r.mean === 42, `Expected mean 42, got ${r.mean}`);
      });
      break;

    case "json_validate":
      addTest("valid JSON passes", () => {
        assert(jsonValidate('{"a":1}').valid === true, "Valid JSON should pass");
      });
      addTest("invalid JSON fails", () => {
        assert(jsonValidate("{bad}").valid === false, "Invalid JSON should fail");
      });
      addTest("array JSON passes", () => {
        assert(jsonValidate("[1,2,3]").valid === true, "Array JSON should pass");
      });
      break;

    default:
      addTest("tool exists in catalog", () => {
        const found = TOOL_CATALOG.find((t) => t.name === toolName);
        assert(found !== undefined, `Tool '${toolName}' not found in catalog`);
      });
      break;
  }

  return result;
}
