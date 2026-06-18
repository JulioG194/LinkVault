import { z } from "zod";
import { isValidTagName, normalizeTagName } from "@/lib/utils/tags";

export const DEFAULT_PAGE_SIZE = 10;

export const tagNameSchema = z
  .string()
  .trim()
  .min(1, "Tag cannot be empty")
  .max(50, "Tag must be 50 characters or fewer")
  .transform(normalizeTagName)
  .refine(isValidTagName, {
    message: "Use lowercase letters, numbers, and hyphens only",
  });

export const tagsInputSchema = z
  .string()
  .trim()
  .transform((value) => {
    if (!value) {
      return [] as string[];
    }

    return value
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
  })
  .pipe(
    z
      .array(tagNameSchema)
      .max(20, "A link can have at most 20 tags")
      .transform((tags) => [...new Set(tags)]),
  );

export const linkSearchParamsSchema = z.object({
  q: z
    .string()
    .trim()
    .max(200, "Search query is too long")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  tags: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      if (!value) {
        return undefined;
      }

      const parsed = value
        .split(",")
        .map((part) => normalizeTagName(part))
        .filter((part) => part.length > 0 && isValidTagName(part));

      const unique = [...new Set(parsed)];
      return unique.length > 0 ? unique : undefined;
    }),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
});

export type LinkSearchParams = z.infer<typeof linkSearchParamsSchema>;

export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type PaginatedResult<T> = PaginationMeta & {
  items: T[];
};

export function buildPaginationMeta(
  total: number,
  page: number,
  pageSize: number,
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    page,
    pageSize,
    total,
    totalPages,
  };
}
