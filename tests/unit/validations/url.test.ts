import { describe, expect, it } from "vitest";
import { httpUrlSchema } from "@/lib/validations/url";

describe("httpUrlSchema", () => {
  it("accepts http and https URLs", () => {
    expect(httpUrlSchema.safeParse("https://example.com/path").success).toBe(
      true,
    );
    expect(httpUrlSchema.safeParse("http://example.com").success).toBe(true);
  });

  it("rejects non-http protocols", () => {
    expect(httpUrlSchema.safeParse("ftp://example.com").success).toBe(false);
  });

  it("rejects invalid URLs", () => {
    expect(httpUrlSchema.safeParse("not-a-url").success).toBe(false);
  });
});
