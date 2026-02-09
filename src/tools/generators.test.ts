import { describe, it, expect } from "vitest";
import { generateSchema, markdownTable, loremIpsum, treeStructure } from "./generators.js";

describe("generateSchema", () => {
  it("infers string type", () => {
    const schema = generateSchema('"hello"');
    expect(schema.type).toBe("string");
  });

  it("infers integer type", () => {
    const schema = generateSchema("42");
    expect(schema.type).toBe("integer");
  });

  it("infers number type for float", () => {
    const schema = generateSchema("3.14");
    expect(schema.type).toBe("number");
  });

  it("infers boolean type", () => {
    const schema = generateSchema("true");
    expect(schema.type).toBe("boolean");
  });

  it("infers null type", () => {
    const schema = generateSchema("null");
    expect(schema.type).toBe("null");
  });

  it("infers object with properties", () => {
    const schema = generateSchema('{"name": "Alice", "age": 30}');
    expect(schema.type).toBe("object");
    expect(schema.required).toEqual(["name", "age"]);
    const props = schema.properties as Record<string, Record<string, unknown>>;
    expect(props.name.type).toBe("string");
    expect(props.age.type).toBe("integer");
  });

  it("infers array with items", () => {
    const schema = generateSchema("[1, 2, 3]");
    expect(schema.type).toBe("array");
    const items = schema.items as Record<string, unknown>;
    expect(items.type).toBe("integer");
  });

  it("infers nested objects", () => {
    const schema = generateSchema('{"user": {"name": "Bob", "active": true}}');
    expect(schema.type).toBe("object");
    const props = schema.properties as Record<string, Record<string, unknown>>;
    expect(props.user.type).toBe("object");
  });

  it("detects date-time format", () => {
    const schema = generateSchema('"2024-01-15T12:00:00Z"');
    expect(schema.format).toBe("date-time");
  });

  it("detects date format", () => {
    const schema = generateSchema('"2024-01-15"');
    expect(schema.format).toBe("date");
  });

  it("detects email format", () => {
    const schema = generateSchema('"test@example.com"');
    expect(schema.format).toBe("email");
  });

  it("detects URI format", () => {
    const schema = generateSchema('"https://example.com"');
    expect(schema.format).toBe("uri");
  });

  it("detects UUID format", () => {
    const schema = generateSchema('"550e8400-e29b-41d4-a716-446655440000"');
    expect(schema.format).toBe("uuid");
  });

  it("handles empty array", () => {
    const schema = generateSchema("[]");
    expect(schema.type).toBe("array");
    expect(schema.items).toBeUndefined();
  });

  it("handles empty object", () => {
    const schema = generateSchema("{}");
    expect(schema.type).toBe("object");
    expect(schema.required).toEqual([]);
  });

  it("throws on invalid JSON", () => {
    expect(() => generateSchema("not json")).toThrow("Invalid JSON");
  });
});

describe("markdownTable", () => {
  it("generates basic table", () => {
    const result = markdownTable(["Name", "Age"], [["Alice", "30"], ["Bob", "25"]], "left");
    expect(result).toContain("| Name");
    expect(result).toContain("| Alice");
    expect(result).toContain("| Bob");
    expect(result).toContain("---");
  });

  it("generates center-aligned table", () => {
    const result = markdownTable(["A", "B"], [["1", "2"]], "center");
    expect(result).toContain(":"); // center alignment markers
  });

  it("generates right-aligned table", () => {
    const result = markdownTable(["A", "B"], [["1", "2"]], "right");
    // right alignment: dashes followed by colon
    const lines = result.split("\n");
    expect(lines[1]).toMatch(/-+:/);
  });

  it("pads short rows", () => {
    const result = markdownTable(["A", "B", "C"], [["1"]], "left");
    const lines = result.split("\n");
    expect(lines[2]).toContain("|"); // should still render 3 columns
  });

  it("handles single column", () => {
    const result = markdownTable(["Name"], [["Alice"], ["Bob"]], "left");
    expect(result.split("\n")).toHaveLength(4); // header + sep + 2 rows
  });

  it("handles empty rows array", () => {
    const result = markdownTable(["A", "B"], [], "left");
    expect(result.split("\n")).toHaveLength(2); // header + separator only
  });
});

describe("loremIpsum", () => {
  it("generates words", () => {
    const result = loremIpsum(5, "words");
    expect(result.split(" ")).toHaveLength(5);
  });

  it("generates sentences", () => {
    const result = loremIpsum(3, "sentences");
    // Each sentence ends with a period
    const sentences = result.split(". ").filter(Boolean);
    expect(sentences.length).toBeGreaterThanOrEqual(2);
  });

  it("generates paragraphs", () => {
    const result = loremIpsum(2, "paragraphs");
    const paragraphs = result.split("\n\n");
    expect(paragraphs).toHaveLength(2);
  });

  it("words are from lorem vocabulary", () => {
    const result = loremIpsum(10, "words");
    const words = result.split(" ");
    for (const word of words) {
      expect(word).toMatch(/^[a-z]+$/);
    }
  });

  it("sentences start with capital letter", () => {
    const result = loremIpsum(1, "sentences");
    expect(result[0]).toMatch(/[A-Z]/);
  });

  it("sentences end with period", () => {
    const result = loremIpsum(1, "sentences");
    expect(result.trim().endsWith(".")).toBe(true);
  });

  it("throws on unknown unit", () => {
    expect(() => loremIpsum(1, "unknown")).toThrow("Unknown unit");
  });
});

describe("treeStructure", () => {
  it("renders flat object", () => {
    const result = treeStructure('{"a": 1, "b": 2}');
    expect(result).toContain("a: 1");
    expect(result).toContain("b: 2");
  });

  it("renders nested object", () => {
    const result = treeStructure('{"parent": {"child": "value"}}');
    expect(result).toContain("parent/");
    expect(result).toContain("child: value");
  });

  it("renders arrays", () => {
    const result = treeStructure("[1, 2, 3]");
    expect(result).toContain("[0]: 1");
    expect(result).toContain("[1]: 2");
    expect(result).toContain("[2]: 3");
  });

  it("renders nested arrays in objects", () => {
    const result = treeStructure('{"items": [1, 2]}');
    expect(result).toContain("items/");
    expect(result).toContain("[0]: 1");
  });

  it("uses tree connectors", () => {
    const result = treeStructure('{"a": 1, "b": 2}');
    expect(result).toContain("├── ");
    expect(result).toContain("└── ");
  });

  it("handles deeply nested structure", () => {
    const result = treeStructure('{"a": {"b": {"c": {"d": "deep"}}}}');
    expect(result).toContain("d: deep");
    expect(result).toContain("a/");
    expect(result).toContain("b/");
    expect(result).toContain("c/");
  });

  it("throws on invalid JSON", () => {
    expect(() => treeStructure("not json")).toThrow("Invalid JSON");
  });
});
