import api, {
  normalizeOptimizerError,
  OptimizerServiceError,
} from "./optimizerService";

import {
  modelCatalogResponseSchema,
  type ModelCatalogResponse,
} from "../schemas/modelCatalogSchema";

import type {
  Provider,
} from "../types/workload";

/* ====================================================== */
/* FETCH MODEL CATALOG                                    */
/* ====================================================== */

export const getModelCatalog = async (
  provider?: Provider,
  signal?: AbortSignal
): Promise<ModelCatalogResponse> => {
  try {
    const { data } = await api.get(
      "/models",
      {
        params: provider
          ? { provider }
          : undefined,

        signal,
      }
    );

    const result =
      modelCatalogResponseSchema.safeParse(data);

    if (!result.success) {
      throw new OptimizerServiceError({
        code: "INVALID_CATALOG_RESPONSE",

        message:
          "The server returned an invalid model catalog.",

        retryable: false,
      });
    }

    return result.data;
  } catch (error) {
    throw new OptimizerServiceError(
      normalizeOptimizerError(error)
    );
  }
};