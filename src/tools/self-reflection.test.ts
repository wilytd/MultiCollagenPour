import { describe, it, expect } from "vitest";
import {
  serverInfo,
  toolCatalog,
  capabilityTest,
  recordToolUsage,
  getUsageStats,
} from "./self-reflection.js";

describe("serverInfo", () => {
  it("returns correct server name", () => {
    const info = serverInfo();
    expect(info.name).toBe("multicollagen-mcp-server");
  });

  it("returns correct version", () => {
    const info = serverInfo();
    expect(info.version).toBe("0.1.0");
  });

  it("reports tool count", () => {
    const info = serverInfo();
    expect(info.tool_count).toBe(19);
  });

  it("reports uptime", () => {
    const info = serverInfo();
    expect(info.uptime_ms).toBeGreaterThanOrEqual(0);
  });

  it("lists capabilities", () => {
    const info = serverInfo();
    expect(info.capabilities.length).toBeGreaterThan(0);
    expect(info.capabilities.some((c) => c.includes("text_transform"))).toBe(true);
    expect(info.capabilities.some((c) => c.includes("math_stats"))).toBe(true);
    expect(info.capabilities.some((c) => c.includes("server_info"))).toBe(true);
  });
});

describe("toolCatalog", () => {
  it("returns all tools with 'all' filter", () => {
    const tools = toolCatalog("all");
    expect(tools.length).toBe(19);
  });

  it("filters text tools", () => {
    const tools = toolCatalog("text");
    expect(tools.every((t) => t.category === "text")).toBe(true);
    expect(tools.length).toBe(6);
  });

  it("filters code tools", () => {
    const tools = toolCatalog("code");
    expect(tools.every((t) => t.category === "code")).toBe(true);
    expect(tools.length).toBe(5);
  });

  it("filters data tools", () => {
    const tools = toolCatalog("data");
    expect(tools.every((t) => t.category === "data")).toBe(true);
    expect(tools.length).toBe(5);
  });

  it("filters meta tools", () => {
    const tools = toolCatalog("meta");
    expect(tools.every((t) => t.category === "meta")).toBe(true);
    expect(tools.length).toBe(3);
  });

  it("each tool has required fields", () => {
    const tools = toolCatalog("all");
    for (const tool of tools) {
      expect(tool.name).toBeTruthy();
      expect(tool.category).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(Array.isArray(tool.parameters)).toBe(true);
    }
  });
});

describe("recordToolUsage and getUsageStats", () => {
  it("records successful usage", () => {
    recordToolUsage("test_tool_success", true);
    const stats = getUsageStats();
    const record = stats.find((s) => s.tool === "test_tool_success");
    expect(record).toBeDefined();
    expect(record!.calls).toBeGreaterThanOrEqual(1);
    expect(record!.errors).toBe(0);
  });

  it("records failed usage", () => {
    recordToolUsage("test_tool_fail", false);
    const stats = getUsageStats();
    const record = stats.find((s) => s.tool === "test_tool_fail");
    expect(record).toBeDefined();
    expect(record!.errors).toBe(1);
  });

  it("accumulates multiple calls", () => {
    const toolName = "test_tool_multi_" + Date.now();
    recordToolUsage(toolName, true);
    recordToolUsage(toolName, true);
    recordToolUsage(toolName, false);
    const stats = getUsageStats();
    const record = stats.find((s) => s.tool === toolName);
    expect(record!.calls).toBe(3);
    expect(record!.errors).toBe(1);
  });

  it("records lastCalled timestamp", () => {
    const toolName = "test_tool_time_" + Date.now();
    recordToolUsage(toolName, true);
    const stats = getUsageStats();
    const record = stats.find((s) => s.tool === toolName);
    expect(record!.lastCalled).toBeDefined();
    expect(new Date(record!.lastCalled!).getTime()).toBeGreaterThan(0);
  });
});

describe("capabilityTest", () => {
  it("runs self-test for text_transform", () => {
    const result = capabilityTest("text_transform");
    expect(result.tool).toBe("text_transform");
    expect(result.passed).toBeGreaterThan(0);
    expect(result.failed).toBe(0);
  });

  it("runs self-test for text_hash", () => {
    const result = capabilityTest("text_hash");
    expect(result.tool).toBe("text_hash");
    expect(result.passed).toBeGreaterThan(0);
    expect(result.failed).toBe(0);
  });

  it("runs self-test for math_stats", () => {
    const result = capabilityTest("math_stats");
    expect(result.tool).toBe("math_stats");
    expect(result.passed).toBeGreaterThan(0);
    expect(result.failed).toBe(0);
  });

  it("runs self-test for json_validate", () => {
    const result = capabilityTest("json_validate");
    expect(result.tool).toBe("json_validate");
    expect(result.passed).toBeGreaterThan(0);
    expect(result.failed).toBe(0);
  });

  it("runs existence check for unknown tool", () => {
    const result = capabilityTest("nonexistent_tool");
    expect(result.failed).toBeGreaterThan(0);
  });

  it("runs existence check for known tool without specific tests", () => {
    const result = capabilityTest("uuid_generate");
    expect(result.passed).toBeGreaterThan(0);
  });
});
