import { describe, expect, it } from "vitest";
import { isSafeFetchUrl, parseHttpUrl } from "@/lib/metadata/is-safe-url";

describe("isSafeFetchUrl", () => {
  it("allows public https URLs", () => {
    const url = parseHttpUrl("https://example.com/page");
    expect(url).not.toBeNull();
    expect(isSafeFetchUrl(url!)).toBe(true);
  });

  it("blocks localhost", () => {
    const url = parseHttpUrl("http://localhost:3000");
    expect(url).not.toBeNull();
    expect(isSafeFetchUrl(url!)).toBe(false);
  });

  it("blocks private IPv4 addresses", () => {
    const url = parseHttpUrl("http://192.168.1.10/internal");
    expect(url).not.toBeNull();
    expect(isSafeFetchUrl(url!)).toBe(false);
  });

  it("blocks non-http protocols", () => {
    const url = parseHttpUrl("file:///etc/passwd");
    expect(url).not.toBeNull();
    expect(isSafeFetchUrl(url!)).toBe(false);
  });

  it("blocks URLs with embedded credentials", () => {
    const url = parseHttpUrl("https://user:pass@example.com");
    expect(url).not.toBeNull();
    expect(isSafeFetchUrl(url!)).toBe(false);
  });
});
