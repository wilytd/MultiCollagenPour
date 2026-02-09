import { describe, it, expect } from "vitest";
import { analyzeCode, jsonValidate, regexTest, diffStrings } from "./code-analysis.js";

describe("analyzeCode", () => {
  it("counts lines correctly", () => {
    const code = `function hello() {
  console.log("hello");
}

// A comment
const x = 1;`;
    const result = analyzeCode(code, "javascript");
    expect(result.total_lines).toBe(6);
    expect(result.blank_lines).toBe(1);
    expect(result.comment_lines).toBe(1);
    expect(result.code_lines).toBe(4);
  });

  it("detects functions in JavaScript", () => {
    const code = `function foo() {}
const bar = () => {}
function baz(x) { return x; }`;
    const result = analyzeCode(code, "javascript");
    expect(result.functions).toContain("foo");
    expect(result.functions).toContain("baz");
  });

  it("detects functions in Python", () => {
    const code = `def foo():
    pass

async def bar():
    pass`;
    const result = analyzeCode(code, "python");
    expect(result.functions).toContain("foo");
    expect(result.functions).toContain("bar");
  });

  it("detects classes", () => {
    const code = `class MyClass {
  constructor() {}
}
export class AnotherClass {}`;
    const result = analyzeCode(code, "typescript");
    expect(result.classes).toContain("MyClass");
    expect(result.classes).toContain("AnotherClass");
  });

  it("detects imports", () => {
    const code = `import { foo } from "bar";
import path from "path";
const x = require("module");`;
    const result = analyzeCode(code, "javascript");
    expect(result.imports).toHaveLength(3);
  });

  it("detects eval() usage", () => {
    const code = `const result = eval("1+1");`;
    const result = analyzeCode(code, "javascript");
    expect(result.issues.some((i) => i.includes("eval()"))).toBe(true);
  });

  it("detects TODO/FIXME comments", () => {
    const code = `// TODO: fix this
const x = 1; // FIXME: broken`;
    const result = analyzeCode(code, "javascript");
    expect(result.issues.some((i) => i.includes("TODO"))).toBe(true);
  });

  it("detects console.log", () => {
    const code = `console.log("debug");`;
    const result = analyzeCode(code, "javascript");
    expect(result.issues.some((i) => i.includes("console.log"))).toBe(true);
  });

  it("detects TypeScript any types", () => {
    const code = `const x: any = 1;
function foo(y: any): any {}`;
    const result = analyzeCode(code, "typescript");
    expect(result.issues.some((i) => i.includes("any"))).toBe(true);
  });

  it("estimates complexity", () => {
    const simpleCode = `const x = 1;`;
    expect(analyzeCode(simpleCode, "javascript").complexity_estimate).toBe("low");

    const complexCode = Array(20)
      .fill(null)
      .map((_, i) => `function fn${i}() { if (true) { for (let i=0; i<10; i++) { while(true) { switch(x) { case 1: break; } } } } }`)
      .join("\n");
    const result = analyzeCode(complexCode, "javascript");
    expect(["high", "very high"]).toContain(result.complexity_estimate);
  });

  it("handles empty code", () => {
    const result = analyzeCode("", "javascript");
    expect(result.total_lines).toBe(1); // empty string splits to [""]
    expect(result.functions).toEqual([]);
  });

  it("handles Python comments with #", () => {
    const code = `# This is a comment
x = 1
# Another comment`;
    const result = analyzeCode(code, "python");
    expect(result.comment_lines).toBe(2);
  });

  it("handles block comments", () => {
    const code = `/* This is
a block comment */
const x = 1;`;
    const result = analyzeCode(code, "javascript");
    expect(result.comment_lines).toBe(2);
  });
});

describe("jsonValidate", () => {
  it("validates correct JSON", () => {
    expect(jsonValidate('{"a": 1, "b": "two"}')).toEqual({
      valid: true,
      parsed: { a: 1, b: "two" },
    });
  });

  it("rejects invalid JSON", () => {
    const result = jsonValidate("{bad json}");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid JSON");
  });

  it("validates arrays", () => {
    expect(jsonValidate("[1, 2, 3]").valid).toBe(true);
  });

  it("validates nested objects", () => {
    expect(jsonValidate('{"a": {"b": {"c": 1}}}').valid).toBe(true);
  });

  it("validates against schema - type check", () => {
    const schema = JSON.stringify({ type: "object" });
    expect(jsonValidate('{"a": 1}', schema).valid).toBe(true);
    expect(jsonValidate('"string"', schema).valid).toBe(false);
  });

  it("validates against schema - required fields", () => {
    const schema = JSON.stringify({
      type: "object",
      required: ["name", "age"],
    });
    expect(jsonValidate('{"name": "Alice", "age": 30}', schema).valid).toBe(true);
    const result = jsonValidate('{"name": "Alice"}', schema);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("missing required property 'age'");
  });

  it("validates against schema - minimum", () => {
    const schema = JSON.stringify({
      type: "object",
      properties: {
        age: { type: "number", minimum: 0 },
      },
    });
    expect(jsonValidate('{"age": 5}', schema).valid).toBe(true);
    const result = jsonValidate('{"age": -1}', schema);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("less than minimum");
  });

  it("validates against schema - maxLength", () => {
    const schema = JSON.stringify({
      type: "object",
      properties: {
        name: { type: "string", maxLength: 5 },
      },
    });
    expect(jsonValidate('{"name": "Abc"}', schema).valid).toBe(true);
    const result = jsonValidate('{"name": "TooLongName"}', schema);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("exceeds maxLength");
  });

  it("rejects invalid schema", () => {
    const result = jsonValidate('{"a": 1}', "not-json");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid schema");
  });
});

describe("regexTest", () => {
  it("finds matches with global flag", () => {
    const result = regexTest("\\d+", "abc 123 def 456", "g");
    expect(result.valid).toBe(true);
    expect(result.count).toBe(2);
  });

  it("finds matches without global flag", () => {
    const result = regexTest("\\d+", "abc 123 def 456", "");
    expect(result.valid).toBe(true);
    expect(result.count).toBe(1);
  });

  it("returns null when no matches", () => {
    const result = regexTest("xyz", "abc def ghi", "g");
    expect(result.matches).toBeNull();
    expect(result.count).toBe(0);
  });

  it("handles case-insensitive flag", () => {
    const result = regexTest("hello", "HELLO world", "gi");
    expect(result.count).toBe(1);
  });

  it("returns error for invalid regex", () => {
    const result = regexTest("[invalid", "test", "g");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid regex");
  });

  it("matches email pattern", () => {
    const result = regexTest(
      "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
      "Contact us at test@example.com or info@foo.org",
      "g"
    );
    expect(result.count).toBe(2);
  });
});

describe("diffStrings", () => {
  it("shows no diff for identical strings", () => {
    const result = diffStrings("hello\nworld", "hello\nworld");
    expect(result.additions).toBe(0);
    expect(result.deletions).toBe(0);
    expect(result.unchanged).toBe(2);
  });

  it("detects additions", () => {
    const result = diffStrings("line1", "line1\nline2");
    expect(result.additions).toBe(1);
  });

  it("detects deletions", () => {
    const result = diffStrings("line1\nline2", "line1");
    expect(result.deletions).toBe(1);
  });

  it("detects modifications", () => {
    const result = diffStrings("old line", "new line");
    expect(result.additions).toBe(1);
    expect(result.deletions).toBe(1);
    expect(result.hunks).toContain("- old line");
    expect(result.hunks).toContain("+ new line");
  });

  it("handles empty strings", () => {
    const result = diffStrings("", "new");
    expect(result.additions).toBe(1);
    expect(result.deletions).toBe(1); // "" vs "new" on the same line index
  });

  it("handles multi-line diffs", () => {
    const original = "A\nB\nC\nD";
    const modified = "A\nX\nC\nY";
    const result = diffStrings(original, modified);
    expect(result.unchanged).toBe(2); // A and C
    expect(result.additions).toBe(2); // X and Y
    expect(result.deletions).toBe(2); // B and D
  });
});
