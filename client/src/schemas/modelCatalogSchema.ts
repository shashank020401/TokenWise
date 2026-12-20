import { z } from "zod";

import {
  modelCatalogEntrySchema,
} from "./workloadSchema";

import {
  PROVIDERS,
} from "../types/workload";

/* ====================================================== */
/* TOKENWISE — MODEL CATALOG VALIDATION                   */
/* ====================================================== */

export const modelCatalogResponseSchema = z
  .object({
    catalogVersion: z.string().min(1),

    pricingVerifiedAt: z.string().refine(
      (value) =>
        !Number.isNaN(Date.parse(value)),
      "Invalid pricing verification date"
    ),

    providerNames: z.record(
      z.enum(PROVIDERS),
      z.string().min(1)
    ),

    models: z.array(
      modelCatalogEntrySchema
    ),

    warnings: z.array(z.string()),
  })
  .strict()
  .superRefine((data, context) => {
    const modelKeys = new Set<string>();

    data.models.forEach((model, index) => {
      const key =
        `${model.provider}:${model.id}`;

      if (modelKeys.has(key)) {
        context.addIssue({
          code: "custom",

          path: ["models", index, "id"],

          message: "Duplicate catalog model",
        });
      }

      modelKeys.add(key);
    });
  });

export type ModelCatalogResponse = z.infer<
  typeof modelCatalogResponseSchema
>;