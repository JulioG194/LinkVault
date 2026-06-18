import { z } from "zod";
import { httpUrlSchema } from "@/lib/validations/url";
import { tagsInputSchema } from "@/lib/validations/search";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value.length === 0 ? null : value))
    .nullable()
    .optional();

const linkFieldsSchema = z.object({
  url: httpUrlSchema,
  title: optionalText(500),
  description: optionalText(2000),
  tags: tagsInputSchema,
});

export const createLinkSchema = linkFieldsSchema;

export const updateLinkSchema = linkFieldsSchema.extend({
  id: z.uuid("Invalid link id"),
});

export const deleteLinkSchema = z.object({
  id: z.uuid("Invalid link id"),
});

export const fetchMetadataSchema = z.object({
  url: httpUrlSchema,
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
export type FetchMetadataInput = z.infer<typeof fetchMetadataSchema>;

export type LinkMetadata = {
  title: string | null;
  description: string | null;
};
