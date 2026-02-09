import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";

/**
 * Integration test: spins up the full MCP server with an in-memory transport
 * and exercises every tool via the protocol.
 */

let client: Client;
let server: McpServer;

async function buildServer(): Promise<McpServer> {
  // We dynamically import the tool functions to register them on a fresh server
  const {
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
  } = await import("./tools/index.js");

  const s = new McpServer({ name: "test-server", version: "0.1.0" });

  s.tool("text_transform", "Transform text", textTransformSchemas.text_transform.shape, async ({ text, operation }) => {
    const result = textTransform(text, operation);
    recordToolUsage("text_transform", true);
    return { content: [{ type: "text", text: result }] };
  });

  s.tool("text_hash", "Hash text", textTransformSchemas.text_hash.shape, async ({ text, algorithm }) => {
    const result = textHash(text, algorithm);
    recordToolUsage("text_hash", true);
    return { content: [{ type: "text", text: result }] };
  });

  s.tool("text_stats", "Text statistics", textTransformSchemas.text_stats.shape, async ({ text }) => {
    const result = textStats(text);
    recordToolUsage("text_stats", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("text_encode", "Encode text", textTransformSchemas.text_encode.shape, async ({ text, operation }) => {
    const result = textEncode(text, operation);
    recordToolUsage("text_encode", true);
    return { content: [{ type: "text", text: result }] };
  });

  s.tool("analyze_code", "Analyze code", codeAnalysisSchemas.analyze_code.shape, async ({ code, language }) => {
    const result = analyzeCode(code, language);
    recordToolUsage("analyze_code", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("json_validate", "Validate JSON", codeAnalysisSchemas.json_validate.shape, async ({ input, schema }) => {
    const result = jsonValidate(input, schema);
    recordToolUsage("json_validate", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("regex_test", "Regex test", codeAnalysisSchemas.regex_test.shape, async ({ pattern, test_string, flags }) => {
    const result = regexTest(pattern, test_string, flags);
    recordToolUsage("regex_test", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("diff_strings", "Diff strings", codeAnalysisSchemas.diff_strings.shape, async ({ original, modified }) => {
    const result = diffStrings(original, modified);
    recordToolUsage("diff_strings", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("math_stats", "Math stats", dataUtilSchemas.math_stats.shape, async ({ numbers }) => {
    const result = mathStats(numbers);
    recordToolUsage("math_stats", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("uuid_generate", "Generate UUIDs", dataUtilSchemas.uuid_generate.shape, async ({ count }) => {
    const result = generateUUIDs(count);
    recordToolUsage("uuid_generate", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("date_utils", "Date utilities", dataUtilSchemas.date_utils.shape, async ({ operation, date, date2, amount, unit, format }) => {
    const result = dateUtils(operation, date, date2, amount, unit, format);
    recordToolUsage("date_utils", true);
    return { content: [{ type: "text", text: result }] };
  });

  s.tool("random_generate", "Random generate", dataUtilSchemas.random_generate.shape, async ({ type, count, min, max, length, choices }) => {
    const result = randomGenerate(type, count, { min, max, length, choices });
    recordToolUsage("random_generate", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("server_info", "Server info", selfReflectionSchemas.server_info.shape, async () => {
    const result = serverInfo();
    recordToolUsage("server_info", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("tool_catalog", "Tool catalog", selfReflectionSchemas.tool_catalog.shape, async ({ category }) => {
    const result = toolCatalog(category);
    recordToolUsage("tool_catalog", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("capability_test", "Capability test", selfReflectionSchemas.capability_test.shape, async ({ tool_name }) => {
    const result = capabilityTest(tool_name);
    recordToolUsage("capability_test", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("generate_schema", "Generate schema", generatorSchemas.generate_schema.shape, async ({ value }) => {
    const result = generateSchema(value);
    recordToolUsage("generate_schema", true);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  });

  s.tool("markdown_table", "Markdown table", generatorSchemas.markdown_table.shape, async ({ headers, rows, alignment }) => {
    const result = markdownTable(headers, rows, alignment);
    recordToolUsage("markdown_table", true);
    return { content: [{ type: "text", text: result }] };
  });

  s.tool("lorem_ipsum", "Lorem ipsum", generatorSchemas.lorem_ipsum.shape, async ({ count, unit }) => {
    const result = loremIpsum(count, unit);
    recordToolUsage("lorem_ipsum", true);
    return { content: [{ type: "text", text: result }] };
  });

  s.tool("tree_structure", "Tree structure", generatorSchemas.tree_structure.shape, async ({ input }) => {
    const result = treeStructure(input);
    recordToolUsage("tree_structure", true);
    return { content: [{ type: "text", text: result }] };
  });

  return s;
}

describe("MCP Server Integration", () => {
  beforeAll(async () => {
    server = await buildServer();
    client = new Client({ name: "test-client", version: "1.0.0" });

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);
  });

  afterAll(async () => {
    await client.close();
  });

  it("lists all tools", async () => {
    const result = await client.listTools();
    expect(result.tools.length).toBe(19);
    const names = result.tools.map((t) => t.name);
    expect(names).toContain("text_transform");
    expect(names).toContain("math_stats");
    expect(names).toContain("server_info");
    expect(names).toContain("generate_schema");
    expect(names).toContain("markdown_table");
    expect(names).toContain("lorem_ipsum");
    expect(names).toContain("tree_structure");
  });

  it("calls text_transform via protocol", async () => {
    const result = await client.callTool({
      name: "text_transform",
      arguments: { text: "hello world", operation: "uppercase" },
    });
    expect(result.content).toEqual([{ type: "text", text: "HELLO WORLD" }]);
  });

  it("calls text_hash via protocol", async () => {
    const result = await client.callTool({
      name: "text_hash",
      arguments: { text: "hello", algorithm: "sha256" },
    });
    const text = (result.content as Array<{ type: string; text: string }>)[0].text;
    expect(text).toHaveLength(64);
  });

  it("calls text_stats via protocol", async () => {
    const result = await client.callTool({
      name: "text_stats",
      arguments: { text: "hello world" },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.words).toBe(2);
    expect(parsed.characters).toBe(11);
  });

  it("calls text_encode via protocol", async () => {
    const result = await client.callTool({
      name: "text_encode",
      arguments: { text: "hello", operation: "base64_encode" },
    });
    expect(result.content).toEqual([{ type: "text", text: "aGVsbG8=" }]);
  });

  it("calls analyze_code via protocol", async () => {
    const result = await client.callTool({
      name: "analyze_code",
      arguments: { code: "function foo() {}\nconst bar = 1;", language: "javascript" },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.total_lines).toBe(2);
    expect(parsed.functions).toContain("foo");
  });

  it("calls json_validate via protocol", async () => {
    const result = await client.callTool({
      name: "json_validate",
      arguments: { input: '{"key": "value"}' },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.valid).toBe(true);
  });

  it("calls regex_test via protocol", async () => {
    const result = await client.callTool({
      name: "regex_test",
      arguments: { pattern: "\\d+", test_string: "abc 123", flags: "g" },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.count).toBe(1);
  });

  it("calls diff_strings via protocol", async () => {
    const result = await client.callTool({
      name: "diff_strings",
      arguments: { original: "a\nb", modified: "a\nc" },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.unchanged).toBe(1);
    expect(parsed.additions).toBe(1);
    expect(parsed.deletions).toBe(1);
  });

  it("calls math_stats via protocol", async () => {
    const result = await client.callTool({
      name: "math_stats",
      arguments: { numbers: [10, 20, 30] },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.mean).toBe(20);
    expect(parsed.sum).toBe(60);
  });

  it("calls uuid_generate via protocol", async () => {
    const result = await client.callTool({
      name: "uuid_generate",
      arguments: { count: 3 },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed).toHaveLength(3);
  });

  it("calls date_utils via protocol", async () => {
    const result = await client.callTool({
      name: "date_utils",
      arguments: { operation: "now", format: "iso" },
    });
    const text = (result.content as Array<{ type: string; text: string }>)[0].text;
    expect(text).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("calls random_generate via protocol", async () => {
    const result = await client.callTool({
      name: "random_generate",
      arguments: { type: "integer", count: 5, min: 1, max: 100 },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed).toHaveLength(5);
    for (const n of parsed) {
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(100);
    }
  });

  it("calls server_info via protocol", async () => {
    const result = await client.callTool({
      name: "server_info",
      arguments: {},
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.name).toBe("multicollagen-mcp-server");
    expect(parsed.tool_count).toBe(19);
  });

  it("calls tool_catalog via protocol", async () => {
    const result = await client.callTool({
      name: "tool_catalog",
      arguments: { category: "text" },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.length).toBe(6);
    expect(parsed.every((t: { category: string }) => t.category === "text")).toBe(true);
  });

  it("calls capability_test via protocol", async () => {
    const result = await client.callTool({
      name: "capability_test",
      arguments: { tool_name: "json_validate" },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.passed).toBeGreaterThan(0);
    expect(parsed.failed).toBe(0);
  });

  it("calls generate_schema via protocol", async () => {
    const result = await client.callTool({
      name: "generate_schema",
      arguments: { value: '{"name": "Alice", "age": 30}' },
    });
    const parsed = JSON.parse((result.content as Array<{ type: string; text: string }>)[0].text);
    expect(parsed.type).toBe("object");
    expect(parsed.required).toContain("name");
    expect(parsed.required).toContain("age");
  });

  it("calls markdown_table via protocol", async () => {
    const result = await client.callTool({
      name: "markdown_table",
      arguments: {
        headers: ["Name", "Age"],
        rows: [["Alice", "30"]],
        alignment: "left",
      },
    });
    const text = (result.content as Array<{ type: string; text: string }>)[0].text;
    expect(text).toContain("| Name");
    expect(text).toContain("| Alice");
  });

  it("calls lorem_ipsum via protocol", async () => {
    const result = await client.callTool({
      name: "lorem_ipsum",
      arguments: { count: 5, unit: "words" },
    });
    const text = (result.content as Array<{ type: string; text: string }>)[0].text;
    expect(text.split(" ")).toHaveLength(5);
  });

  it("calls tree_structure via protocol", async () => {
    const result = await client.callTool({
      name: "tree_structure",
      arguments: { input: '{"a": {"b": 1}, "c": 2}' },
    });
    const text = (result.content as Array<{ type: string; text: string }>)[0].text;
    expect(text).toContain("a/");
    expect(text).toContain("c: 2");
  });
});
