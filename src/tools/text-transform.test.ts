import { describe, it, expect } from "vitest";
import { textTransform, textHash, textStats, textEncode } from "./text-transform.js";

describe("textTransform", () => {
  it("converts to uppercase", () => {
    expect(textTransform("hello world", "uppercase")).toBe("HELLO WORLD");
  });

  it("converts to lowercase", () => {
    expect(textTransform("HELLO WORLD", "lowercase")).toBe("hello world");
  });

  it("converts to title case", () => {
    expect(textTransform("hello world foo", "title_case")).toBe("Hello World Foo");
  });

  it("converts to camelCase", () => {
    expect(textTransform("hello world", "camel_case")).toBe("helloWorld");
    expect(textTransform("foo-bar-baz", "camel_case")).toBe("fooBarBaz");
  });

  it("converts to snake_case", () => {
    expect(textTransform("helloWorld", "snake_case")).toBe("hello_world");
    expect(textTransform("Hello World", "snake_case")).toBe("hello_world");
  });

  it("converts to kebab-case", () => {
    expect(textTransform("helloWorld", "kebab_case")).toBe("hello-world");
    expect(textTransform("Hello World", "kebab_case")).toBe("hello-world");
  });

  it("reverses text", () => {
    expect(textTransform("hello", "reverse")).toBe("olleh");
    expect(textTransform("abcdef", "reverse")).toBe("fedcba");
  });

  it("trims whitespace", () => {
    expect(textTransform("  hello  ", "trim")).toBe("hello");
    expect(textTransform("\t\nhello\n\t", "trim")).toBe("hello");
  });

  it("creates slugs", () => {
    expect(textTransform("Hello World! This is a Test.", "slug")).toBe(
      "hello-world-this-is-a-test"
    );
    expect(textTransform("  Multiple   Spaces  ", "slug")).toBe("multiple-spaces");
  });

  it("handles empty string", () => {
    expect(textTransform("", "uppercase")).toBe("");
    expect(textTransform("", "reverse")).toBe("");
  });

  it("throws on unknown operation", () => {
    expect(() => textTransform("hello", "unknown_op")).toThrow("Unknown operation");
  });
});

describe("textHash", () => {
  it("produces sha256 hash", () => {
    const hash = textHash("hello", "sha256");
    expect(hash).toHaveLength(64);
    expect(hash).toBe("2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
  });

  it("produces md5 hash", () => {
    const hash = textHash("hello", "md5");
    expect(hash).toHaveLength(32);
    expect(hash).toBe("5d41402abc4b2a76b9719d911017c592");
  });

  it("produces sha1 hash", () => {
    const hash = textHash("hello", "sha1");
    expect(hash).toHaveLength(40);
  });

  it("produces sha512 hash", () => {
    const hash = textHash("hello", "sha512");
    expect(hash).toHaveLength(128);
  });

  it("different inputs produce different hashes", () => {
    expect(textHash("hello", "sha256")).not.toBe(textHash("world", "sha256"));
  });

  it("same input always produces same hash", () => {
    expect(textHash("test", "sha256")).toBe(textHash("test", "sha256"));
  });
});

describe("textStats", () => {
  it("counts characters", () => {
    expect(textStats("hello").characters).toBe(5);
  });

  it("counts words", () => {
    expect(textStats("hello world foo").words).toBe(3);
  });

  it("counts lines", () => {
    expect(textStats("line1\nline2\nline3").lines).toBe(3);
  });

  it("counts sentences", () => {
    expect(textStats("Hello. World! How?").sentences).toBe(3);
  });

  it("counts paragraphs", () => {
    expect(textStats("Para one.\n\nPara two.\n\nPara three.").paragraphs).toBe(3);
  });

  it("finds most frequent letter", () => {
    const stats = textStats("aabbba");
    expect(stats.most_frequent_letter).toBe("a");
  });

  it("calculates average word length", () => {
    const stats = textStats("ab cd ef");
    expect(stats.avg_word_length).toBe(2);
  });

  it("handles empty string", () => {
    const stats = textStats("");
    expect(stats.characters).toBe(0);
    expect(stats.words).toBe(0);
    expect(stats.lines).toBe(0);
  });
});

describe("textEncode", () => {
  it("base64 encodes", () => {
    expect(textEncode("hello", "base64_encode")).toBe("aGVsbG8=");
  });

  it("base64 decodes", () => {
    expect(textEncode("aGVsbG8=", "base64_decode")).toBe("hello");
  });

  it("roundtrips base64", () => {
    const original = "Hello, World! 123 ~!@#$%";
    expect(textEncode(textEncode(original, "base64_encode"), "base64_decode")).toBe(original);
  });

  it("url encodes", () => {
    expect(textEncode("hello world&foo=bar", "url_encode")).toBe("hello%20world%26foo%3Dbar");
  });

  it("url decodes", () => {
    expect(textEncode("hello%20world%26foo%3Dbar", "url_decode")).toBe("hello world&foo=bar");
  });

  it("roundtrips url encoding", () => {
    const original = "key=value&another=one two";
    expect(textEncode(textEncode(original, "url_encode"), "url_decode")).toBe(original);
  });

  it("throws on unknown operation", () => {
    expect(() => textEncode("hello", "unknown")).toThrow("Unknown encoding operation");
  });
});
