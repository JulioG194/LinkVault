import { z } from "zod";

export const httpUrlSchema = z
  .string()
  .trim()
  .pipe(z.url("Enter a valid URL"))
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must use http or https" },
  )
  .transform((value) => new URL(value).href);
