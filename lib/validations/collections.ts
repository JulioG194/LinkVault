import { z } from "zod";

const optionalDescription = z
  .string()
  .trim()
  .max(1000, "Description must be 1000 characters or fewer")
  .transform((value) => (value.length === 0 ? null : value))
  .nullable()
  .optional();

export const createCollectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  description: optionalDescription,
  isPublic: z
    .union([
      z.literal("on"),
      z.literal("true"),
      z.boolean(),
      z.null(),
      z.undefined(),
    ])
    .optional()
    .transform(
      (value) => value === "on" || value === "true" || value === true,
    ),
});

export const updateCollectionSchema = createCollectionSchema.extend({
  id: z.uuid("Invalid collection id"),
});

export const collectionIdSchema = z.object({
  id: z.uuid("Invalid collection id"),
});

export const collectionLinkActionSchema = z.object({
  collectionId: z.uuid("Invalid collection id"),
  linkId: z.uuid("Invalid link id"),
});

export const publicCollectionSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid collection slug");

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
