import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/utils/slug";

describe("slugify", () => {
  it("normalizes names into URL-safe slugs", () => {
    expect(slugify("  My Reading List! ")).toBe("my-reading-list");
  });

  it("strips diacritics", () => {
    expect(slugify("Café Resources")).toBe("cafe-resources");
  });

  it("falls back when input has no slug characters", () => {
    expect(slugify("***")).toBe("collection");
  });
});
