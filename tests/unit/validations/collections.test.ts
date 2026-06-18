import { describe, expect, it } from "vitest";
import {
  createCollectionSchema,
  publicCollectionSlugSchema,
} from "@/lib/validations/collections";
import { linkSearchParamsSchema } from "@/lib/validations/search";

describe("collection schemas", () => {
  it("parses create collection input", () => {
    const result = createCollectionSchema.safeParse({
      name: "Reading List",
      description: "Articles to read",
      isPublic: "on",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isPublic).toBe(true);
      expect(result.data.description).toBe("Articles to read");
    }
  });

  it("defaults isPublic to false when checkbox is absent", () => {
    const result = createCollectionSchema.safeParse({
      name: "Private list",
      description: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isPublic).toBe(false);
    }
  });

  it("validates public slug format", () => {
    expect(publicCollectionSlugSchema.safeParse("reading-list").success).toBe(
      true,
    );
    expect(publicCollectionSlugSchema.safeParse("Invalid Slug").success).toBe(
      false,
    );
  });
});

describe("linkSearchParamsSchema", () => {
  it("parses query params with tags and pagination", () => {
    const result = linkSearchParamsSchema.safeParse({
      q: "react",
      tags: "typescript,react",
      page: "2",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe("react");
      expect(result.data.tags).toEqual(["typescript", "react"]);
      expect(result.data.page).toBe(2);
    }
  });
});
