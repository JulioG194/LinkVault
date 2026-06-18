import { describe, expect, it } from "vitest";
import {
  isValidTagName,
  normalizeTagName,
  parseTagsInput,
} from "@/lib/utils/tags";

describe("tags utils", () => {
  it("normalizes and deduplicates comma-separated tags", () => {
    expect(parseTagsInput(" React, typescript, react ")).toEqual([
      "react",
      "typescript",
    ]);
  });

  it("validates tag name pattern", () => {
    expect(isValidTagName("nextjs")).toBe(true);
    expect(isValidTagName("next js")).toBe(false);
    expect(isValidTagName(normalizeTagName("TypeScript"))).toBe(true);
  });
});
