import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import {
  textTransformSchemas,
  textTransform,
  textHash,
  textStats,
  textEncode,
  codeAnalysisSchemas,
  analyzeCode,
  jsonValidate,
  regexTest,
  diffStrings,
  dataUtilSchemas,
  mathStats,
  generateUUIDs,
  dateUtils,
  randomGenerate,
  selfReflectionSchemas,
  serverInfo,
  toolCatalog,
  capabilityTest,
  recordToolUsage,
  generatorSchemas,
  generateSchema,
  markdownTable,
  loremIpsum,
  treeStructure,
} from "./tools/index.js";

const server = new McpServer({
  name: "multicollagen-mcp-server",
  version: "0.1.0",
});

// ── Text Tools ──────────────────────────────────────────────────────────

server.tool(
  "text_transform",
  "Transform text between cases/formats: uppercase, lowercase, title_case, camel_case, snake_case, kebab_case, reverse, trim, slug",
  textTransformSchemas.text_transform.shape,
  async ({ text, operation }) => {
    try {
      const result = textTransform(text, operation);
      recordToolUsage("text_transform", true);
      return { content: [{ type: "text", text: result }] };
    } catch (e) {
      recordToolUsage("text_transform", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "text_hash",
  "Generate cryptographic hashes (md5, sha1, sha256, sha512) of text",
  textTransformSchemas.text_hash.shape,
  async ({ text, algorithm }) => {
    try {
      const result = textHash(text, algorithm);
      recordToolUsage("text_hash", true);
      return { content: [{ type: "text", text: result }] };
    } catch (e) {
      recordToolUsage("text_hash", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "text_stats",
  "Analyze text: character count, word count, line count, sentences, paragraphs, letter frequency, average word length",
  textTransformSchemas.text_stats.shape,
  async ({ text }) => {
    try {
      const result = textStats(text);
      recordToolUsage("text_stats", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("text_stats", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "text_encode",
  "Encode/decode text: base64_encode, base64_decode, url_encode, url_decode",
  textTransformSchemas.text_encode.shape,
  async ({ text, operation }) => {
    try {
      const result = textEncode(text, operation);
      recordToolUsage("text_encode", true);
      return { content: [{ type: "text", text: result }] };
    } catch (e) {
      recordToolUsage("text_encode", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

// ── Code Analysis Tools ─────────────────────────────────────────────────

server.tool(
  "analyze_code",
  "Analyze source code: line counts, function/class detection, imports, complexity estimation, issue detection (eval, TODO, long lines, console.log, TS any)",
  codeAnalysisSchemas.analyze_code.shape,
  async ({ code, language }) => {
    try {
      const result = analyzeCode(code, language);
      recordToolUsage("analyze_code", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("analyze_code", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "json_validate",
  "Validate JSON with optional JSON Schema checking (type, required, minimum, maxLength)",
  codeAnalysisSchemas.json_validate.shape,
  async ({ input, schema }) => {
    try {
      const result = jsonValidate(input, schema);
      recordToolUsage("json_validate", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("json_validate", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "regex_test",
  "Test a regular expression pattern against a string, returning all matches and match count",
  codeAnalysisSchemas.regex_test.shape,
  async ({ pattern, test_string, flags }) => {
    try {
      const result = regexTest(pattern, test_string, flags);
      recordToolUsage("regex_test", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("regex_test", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "diff_strings",
  "Compare two strings line-by-line, showing additions (+), deletions (-), and unchanged lines",
  codeAnalysisSchemas.diff_strings.shape,
  async ({ original, modified }) => {
    try {
      const result = diffStrings(original, modified);
      recordToolUsage("diff_strings", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("diff_strings", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

// ── Data Utility Tools ──────────────────────────────────────────────────

server.tool(
  "math_stats",
  "Statistical analysis: count, sum, mean, median, mode, min/max, range, variance, std deviation, percentiles, IQR",
  dataUtilSchemas.math_stats.shape,
  async ({ numbers }) => {
    try {
      const result = mathStats(numbers);
      recordToolUsage("math_stats", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("math_stats", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "uuid_generate",
  "Generate one or more v4 UUIDs",
  dataUtilSchemas.uuid_generate.shape,
  async ({ count, version: _version }) => {
    try {
      const result = generateUUIDs(count);
      recordToolUsage("uuid_generate", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("uuid_generate", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "date_utils",
  "Date operations: now (current time), parse, format (iso/unix/human/date/time), diff (between two dates), add (days/hours/minutes/seconds)",
  dataUtilSchemas.date_utils.shape,
  async ({ operation, date, date2, amount, unit, format }) => {
    try {
      const result = dateUtils(operation, date, date2, amount, unit, format);
      recordToolUsage("date_utils", true);
      return { content: [{ type: "text", text: result }] };
    } catch (e) {
      recordToolUsage("date_utils", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "random_generate",
  "Generate random values: integer, float, string, hex, or choice from array",
  dataUtilSchemas.random_generate.shape,
  async ({ type, count, min, max, length, choices }) => {
    try {
      const result = randomGenerate(type, count, { min, max, length, choices });
      recordToolUsage("random_generate", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("random_generate", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

// ── Meta / Self-Reflection Tools ────────────────────────────────────────

server.tool(
  "server_info",
  "Get server metadata: name, version, capabilities, tool count, uptime, and usage statistics",
  selfReflectionSchemas.server_info.shape,
  async () => {
    try {
      const result = serverInfo();
      recordToolUsage("server_info", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("server_info", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "tool_catalog",
  "List available tools with descriptions and parameters, filterable by category (all, text, code, data, meta)",
  selfReflectionSchemas.tool_catalog.shape,
  async ({ category }) => {
    try {
      const result = toolCatalog(category);
      recordToolUsage("tool_catalog", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("tool_catalog", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "capability_test",
  "Run a self-test suite for a specific tool and report pass/fail results",
  selfReflectionSchemas.capability_test.shape,
  async ({ tool_name }) => {
    try {
      const result = capabilityTest(tool_name);
      recordToolUsage("capability_test", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("capability_test", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

// ── Generator Tools ─────────────────────────────────────────────────────

server.tool(
  "generate_schema",
  "Infer a JSON Schema from a JSON value, detecting types, required fields, and common formats (date, email, uri, uuid)",
  generatorSchemas.generate_schema.shape,
  async ({ value }) => {
    try {
      const result = generateSchema(value);
      recordToolUsage("generate_schema", true);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      recordToolUsage("generate_schema", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "markdown_table",
  "Generate a formatted Markdown table from headers and rows, with left/center/right alignment",
  generatorSchemas.markdown_table.shape,
  async ({ headers, rows, alignment }) => {
    try {
      const result = markdownTable(headers, rows, alignment);
      recordToolUsage("markdown_table", true);
      return { content: [{ type: "text", text: result }] };
    } catch (e) {
      recordToolUsage("markdown_table", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "lorem_ipsum",
  "Generate placeholder lorem ipsum text in words, sentences, or paragraphs",
  generatorSchemas.lorem_ipsum.shape,
  async ({ count, unit }) => {
    try {
      const result = loremIpsum(count, unit);
      recordToolUsage("lorem_ipsum", true);
      return { content: [{ type: "text", text: result }] };
    } catch (e) {
      recordToolUsage("lorem_ipsum", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "tree_structure",
  "Render a nested JSON object/array as an ASCII tree visualization",
  generatorSchemas.tree_structure.shape,
  async ({ input }) => {
    try {
      const result = treeStructure(input);
      recordToolUsage("tree_structure", true);
      return { content: [{ type: "text", text: result }] };
    } catch (e) {
      recordToolUsage("tree_structure", false);
      return {
        content: [{ type: "text", text: `Error: ${e instanceof Error ? e.message : String(e)}` }],
        isError: true,
      };
    }
  }
);

// ── Server startup ──────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MultiCollagen MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
