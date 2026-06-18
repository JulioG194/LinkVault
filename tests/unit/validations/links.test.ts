import { describe, expect, it } from "vitest";
import {
  createLinkSchema,
  deleteLinkSchema,
  updateLinkSchema,
} from "@/lib/validations/links";

const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

describe("link schemas", () => {
  it("parses create input with optional fields and tags", () => {
    const result = createLinkSchema.safeParse({
      url: "https://example.com",
      title: "",
      description: "",
      tags: "react, nextjs",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.url).toContain("example.com");
      expect(result.data.title).toBeNull();
      expect(result.data.tags).toEqual(["react", "nextjs"]);
    }
  });

  it("rejects invalid tag names", () => {
    const result = createLinkSchema.safeParse({
      url: "https://example.com",
      title: "",
      description: "",
      tags: "bad tag",
    });

    expect(result.success).toBe(false);
  });

  it("requires a valid uuid for update and delete", () => {
    expect(
      updateLinkSchema.safeParse({
        id: validUuid,
        url: "https://example.com",
        title: "",
        description: "",
        tags: "",
      }).success,
    ).toBe(true);

    expect(deleteLinkSchema.safeParse({ id: "not-a-uuid" }).success).toBe(false);
  });
});
