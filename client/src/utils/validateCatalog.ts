import { z } from "zod";

import {
  modelCatalogEntrySchema,
} from "../schemas/workloadSchema";

import {
  PROVIDERS,
  MODEL_TIERS,
} from "../types/workload";

import {
  MODEL_CATALOG,
} from "../data/modelCatalog";

export const validateCatalog = () => {
  const errors: string[] = [];

  const validation = z
    .array(modelCatalogEntrySchema)
    .safeParse(MODEL_CATALOG);

  if (!validation.success) {
    return {
      valid: false,

      errors: validation.error.issues.map(
        (issue) =>
          `${issue.path.join(".")}: ${issue.message}`
      ),
    };
  }

  const identifiers = new Set<string>();

  for (const model of validation.data) {
    const key = `${model.provider}:${model.id}`;

    if (identifiers.has(key)) {
      errors.push(`Duplicate model: ${key}`);
    }

    identifiers.add(key);
  }

  for (const provider of PROVIDERS) {
    for (const tier of MODEL_TIERS) {
      const exists = validation.data.some(
        (model) =>
          model.provider === provider &&
          model.tier === tier
      );

      if (!exists) {
        errors.push(
          `Missing ${tier} model for ${provider}`
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};