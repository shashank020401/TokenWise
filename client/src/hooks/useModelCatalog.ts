import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getModelCatalog,
} from "../services/modelService";

import {
  normalizeOptimizerError,
} from "../services/optimizerService";

import type {
  ModelCatalogResponse,
} from "../schemas/modelCatalogSchema";

import type {
  Provider,
} from "../types/workload";

/* ====================================================== */
/* MODEL CATALOG HOOK                                     */
/* ====================================================== */

export const useModelCatalog = () => {
  const [catalog, setCatalog] =
    useState<ModelCatalogResponse | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [revision, setRevision] =
    useState(0);

  /* ==================================================== */
  /* FETCH CATALOG                                        */
  /* ==================================================== */

  useEffect(() => {
    const controller = new AbortController();

    const loadCatalog = async () => {
      setLoading(true);

      setError(null);

      try {
        const response =
          await getModelCatalog(
            undefined,
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        setCatalog(response);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setCatalog(null);

        setError(
          normalizeOptimizerError(error).message
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadCatalog();

    return () => {
      controller.abort();
    };
  }, [revision]);

  /* ==================================================== */
  /* DERIVED CATALOG DATA                                 */
  /* ==================================================== */

  const models = useMemo(
    () => catalog?.models ?? [],
    [catalog]
  );

  const providerCount = useMemo(
    () =>
      new Set(
        models.map((model) => model.provider)
      ).size,
    [models]
  );

  const getModelsByProvider = useCallback(
    (provider: Provider) =>
      models.filter(
        (model) => model.provider === provider
      ),
    [models]
  );

  const getModel = useCallback(
    (provider: Provider, modelId: string) =>
      models.find(
        (model) =>
          model.provider === provider &&
          model.id === modelId
      ),
    [models]
  );

  const reload = useCallback(() => {
    setRevision((previous) => previous + 1);
  }, []);

  return {
    catalog,

    models,

    loading,

    error,

    reload,

    providerCount,

    modelCount: models.length,

    catalogVersion:
      catalog?.catalogVersion ?? null,

    pricingVerifiedAt:
      catalog?.pricingVerifiedAt ?? null,

    warnings: catalog?.warnings ?? [],

    getModelsByProvider,

    getModel,

    isReady:
      !loading &&
      !error &&
      catalog !== null &&
      models.length > 0,
  };
};