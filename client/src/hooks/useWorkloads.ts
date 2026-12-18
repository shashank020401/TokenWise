import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import type {
  Workload,
  WorkloadInput,
  WorkloadMetrics,
  InputMode,
  AIInference,
  OptimizationSettings,
  OptimizerConfiguration,
  OptimizationRequest,
} from "../types/workload";

import {
  workloadInputSchema,
  workloadSchema,
  optimizerConfigurationSchema,
  optimizationSettingsSchema,
  optimizationRequestSchema,
  MAX_WORKLOADS,
} from "../schemas/workloadSchema";

import {
  WORKLOAD_STORAGE_KEY,
  createDefaultConfiguration,
  DEFAULT_OPTIMIZATION_SETTINGS,
} from "../constants/workloadConstants";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface WorkloadMetadata {
  source?: InputMode;
  inferredFields?: AIInference[];
}

type ActionResult<T = undefined> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

interface InitialState {
  configuration: OptimizerConfiguration;
  storageError: string | null;
}

/* ====================================================== */
/* LOAD SAVED CONFIGURATION                               */
/* ====================================================== */

const loadConfiguration = (): InitialState => {
  const fallback = createDefaultConfiguration();

  if (typeof window === "undefined") {
    return {
      configuration: fallback,
      storageError: null,
    };
  }

  try {
    const stored = localStorage.getItem(
      WORKLOAD_STORAGE_KEY
    );

    if (!stored) {
      return {
        configuration: fallback,
        storageError: null,
      };
    }

    const parsed: unknown = JSON.parse(stored);

    const result =
      optimizerConfigurationSchema.safeParse(parsed);

    if (!result.success) {
      return {
        configuration: fallback,
        storageError:
          "Saved configuration is invalid. A new workspace has been initialized.",
      };
    }

    return {
      configuration: result.data,
      storageError: null,
    };
  } catch {
    return {
      configuration: fallback,
      storageError:
        "Unable to restore your saved configuration.",
    };
  }
};

/* ====================================================== */
/* EXTRACT WORKLOAD INPUT                                 */
/* ====================================================== */

const extractWorkloadInput = (
  workload: Workload
): WorkloadInput => ({
  name: workload.name,
  provider: workload.provider,
  modelId: workload.modelId,
  taskType: workload.taskType,
  qualityTier: workload.qualityTier,
  monthlyRequests: workload.monthlyRequests,
  inputTokens: workload.inputTokens,
  outputTokens: workload.outputTokens,
  repeatedPrefixPercentage:
    workload.repeatedPrefixPercentage,
  batchEligiblePercentage:
    workload.batchEligiblePercentage,
});

/* ====================================================== */
/* CALCULATE WORKLOAD METRICS                             */
/* ====================================================== */

export const calculateWorkloadMetrics = (
  workloads: Workload[]
): WorkloadMetrics => {
  const totals = workloads.reduce(
    (accumulator, workload) => {
      accumulator.monthlyRequests +=
        workload.monthlyRequests;

      accumulator.monthlyInputTokens +=
        workload.monthlyRequests *
        workload.inputTokens;

      accumulator.monthlyOutputTokens +=
        workload.monthlyRequests *
        workload.outputTokens;

      return accumulator;
    },
    {
      monthlyRequests: 0,
      monthlyInputTokens: 0,
      monthlyOutputTokens: 0,
    }
  );

  return {
    totalWorkloads: workloads.length,

    monthlyRequests:
      totals.monthlyRequests,

    monthlyInputTokens:
      totals.monthlyInputTokens,

    monthlyOutputTokens:
      totals.monthlyOutputTokens,

    monthlyTotalTokens:
      totals.monthlyInputTokens +
      totals.monthlyOutputTokens,
  };
};

/* ====================================================== */
/* MAIN WORKLOAD HOOK                                     */
/* ====================================================== */

export const useWorkloads = () => {
  const [initialState] = useState(loadConfiguration);

  const [configuration, setConfiguration] =
    useState<OptimizerConfiguration>(
      initialState.configuration
    );

  const [storageError, setStorageError] =
    useState<string | null>(
      initialState.storageError
    );

  const [isPersisted, setIsPersisted] =
    useState(false);

  const { workloads, settings } = configuration;

  /* ==================================================== */
  /* AUTOMATIC LOCAL STORAGE PERSISTENCE                  */
  /* ==================================================== */

  useEffect(() => {
    // Defer the write until after paint, but flush before navigation or tab suspension.
    let pending = true;
    const save = () => {
      if (!pending) return;
      pending = false;
      try {
        localStorage.setItem(WORKLOAD_STORAGE_KEY, JSON.stringify(configuration));
        setIsPersisted(true);
      } catch {
        setIsPersisted(false);
        setStorageError(
          "Your changes could not be saved locally. " +
          "They may be lost when you refresh the page."
        );
      }
    };

    const timer = window.setTimeout(save, 80);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [configuration]);

  /* ==================================================== */
  /* ADD WORKLOAD                                         */
  /* ==================================================== */

  const addWorkload = useCallback(
    (
      input: WorkloadInput,
      metadata: WorkloadMetadata = {}
    ): ActionResult<Workload> => {
      if (workloads.length >= MAX_WORKLOADS) {
        return {
          success: false,
          error:
            `You can configure up to ${MAX_WORKLOADS} workloads.`,
        };
      }

      const validation =
        workloadInputSchema.safeParse(input);

      if (!validation.success) {
        return {
          success: false,
          error:
            validation.error.issues[0]?.message ??
            "Invalid workload configuration.",
        };
      }

      const timestamp = new Date().toISOString();

      const candidate: Workload = {
        ...validation.data,

        id: crypto.randomUUID(),

        source: metadata.source ?? "manual",

        inferredFields:
          metadata.source === "ai"
            ? metadata.inferredFields ?? []
            : [],

        createdAt: timestamp,

        updatedAt: timestamp,
      };

      const result =
        workloadSchema.safeParse(candidate);

      if (!result.success) {
        return {
          success: false,
          error:
            result.error.issues[0]?.message ??
            "Unable to create workload.",
        };
      }

      const workload = result.data;

      setConfiguration((previous) => ({
        ...previous,

        workloads: [
          ...previous.workloads,
          workload,
        ],

        updatedAt: timestamp,
      }));

      return {
        success: true,
        data: workload,
      };
    },
    [workloads.length]
  );

  /* ==================================================== */
  /* UPDATE WORKLOAD                                      */
  /* ==================================================== */

  const updateWorkload = useCallback(
    (
      id: string,
      updates: Partial<WorkloadInput>
    ): ActionResult<Workload> => {
      const existing = workloads.find(
        (workload) => workload.id === id
      );

      if (!existing) {
        return {
          success: false,
          error: "Workload not found.",
        };
      }

      const validation =
        workloadInputSchema.safeParse({
          ...extractWorkloadInput(existing),
          ...updates,
        });

      if (!validation.success) {
        return {
          success: false,
          error:
            validation.error.issues[0]?.message ??
            "Invalid workload configuration.",
        };
      }

      const timestamp = new Date().toISOString();

      /*
       * Remove the AI-inferred marker when the user
       * changes the corresponding field manually.
       */

      const inferredFields =
        existing.inferredFields.filter(
          ({ field }) =>
            validation.data[field] === existing[field]
        );

      const updatedWorkload: Workload = {
        ...existing,
        ...validation.data,

        inferredFields,

        updatedAt: timestamp,
      };

      setConfiguration((previous) => ({
        ...previous,

        workloads: previous.workloads.map(
          (workload) =>
            workload.id === id
              ? updatedWorkload
              : workload
        ),

        updatedAt: timestamp,
      }));

      return {
        success: true,
        data: updatedWorkload,
      };
    },
    [workloads]
  );

  /* ==================================================== */
  /* DELETE WORKLOAD                                      */
  /* ==================================================== */

  const removeWorkload = useCallback(
    (id: string): ActionResult => {
      const exists = workloads.some(
        (workload) => workload.id === id
      );

      if (!exists) {
        return {
          success: false,
          error: "Workload not found.",
        };
      }

      setConfiguration((previous) => ({
        ...previous,

        workloads: previous.workloads.filter(
          (workload) => workload.id !== id
        ),

        updatedAt: new Date().toISOString(),
      }));

      return {
        success: true,
        data: undefined,
      };
    },
    [workloads]
  );

  /* ==================================================== */
  /* DUPLICATE WORKLOAD                                   */
  /* ==================================================== */

  const duplicateWorkload = useCallback(
    (id: string): ActionResult<Workload> => {
      const existing = workloads.find(
        (workload) => workload.id === id
      );

      if (!existing) {
        return {
          success: false,
          error: "Workload not found.",
        };
      }

      const input = extractWorkloadInput(existing);

      return addWorkload(
        {
          ...input,

          name: `${input.name.slice(0, 93)} (Copy)`,
        },
        {
          source: existing.source,

          inferredFields:
            existing.inferredFields.filter(
              ({ field }) => field !== "name"
            ),
        }
      );
    },
    [workloads, addWorkload]
  );

  /* ==================================================== */
  /* GET WORKLOAD BY ID                                   */
  /* ==================================================== */

  const getWorkload = useCallback(
    (id: string): Workload | undefined =>
      workloads.find(
        (workload) => workload.id === id
      ),
    [workloads]
  );

  /* ==================================================== */
  /* CONFIRM AI-INFERRED FIELD                            */
  /* ==================================================== */

  const confirmInferredField = useCallback(
    (
      id: string,
      field: AIInference["field"]
    ): ActionResult => {
      const existing = workloads.find(
        (workload) => workload.id === id
      );

      if (!existing) {
        return {
          success: false,
          error: "Workload not found.",
        };
      }

      const timestamp = new Date().toISOString();

      setConfiguration((previous) => ({
        ...previous,

        workloads: previous.workloads.map(
          (workload) =>
            workload.id === id
              ? {
                  ...workload,

                  inferredFields:
                    workload.inferredFields.filter(
                      (inference) =>
                        inference.field !== field
                    ),

                  updatedAt: timestamp,
                }
              : workload
        ),

        updatedAt: timestamp,
      }));

      return {
        success: true,
        data: undefined,
      };
    },
    [workloads]
  );

  /* ==================================================== */
  /* CONFIRM ALL AI-INFERRED FIELDS                       */
  /* ==================================================== */

  const confirmAllInferredFields = useCallback(
    (id: string): ActionResult => {
      const exists = workloads.some(
        (workload) => workload.id === id
      );

      if (!exists) {
        return {
          success: false,
          error: "Workload not found.",
        };
      }

      const timestamp = new Date().toISOString();

      setConfiguration((previous) => ({
        ...previous,

        workloads: previous.workloads.map(
          (workload) =>
            workload.id === id
              ? {
                  ...workload,
                  inferredFields: [],
                  updatedAt: timestamp,
                }
              : workload
        ),

        updatedAt: timestamp,
      }));

      return {
        success: true,
        data: undefined,
      };
    },
    [workloads]
  );

  /* ==================================================== */
  /* UPDATE OPTIMIZATION SETTINGS                         */
  /* ==================================================== */

  const updateSettings = useCallback(
    (
      updates: Partial<OptimizationSettings>
    ): ActionResult<OptimizationSettings> => {
      const validation =
        optimizationSettingsSchema.safeParse({
          ...settings,
          ...updates,
        });

      if (!validation.success) {
        return {
          success: false,
          error: "Invalid optimization settings.",
        };
      }

      setConfiguration((previous) => ({
        ...previous,

        settings: validation.data,

        updatedAt: new Date().toISOString(),
      }));

      return {
        success: true,
        data: validation.data,
      };
    },
    [settings]
  );

  /* ==================================================== */
  /* TOGGLE OPTIMIZATION STRATEGY                         */
  /* ==================================================== */

  const toggleStrategy = useCallback(
    (strategy: keyof OptimizationSettings) => {
      setConfiguration((previous) => ({
        ...previous,

        settings: {
          ...previous.settings,

          [strategy]:
            !previous.settings[strategy],
        },

        updatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  /* ==================================================== */
  /* RESET OPTIMIZATION SETTINGS                          */
  /* ==================================================== */

  const resetSettings = useCallback(() => {
    setConfiguration((previous) => ({
      ...previous,

      settings: {
        ...DEFAULT_OPTIMIZATION_SETTINGS,
      },

      updatedAt: new Date().toISOString(),
    }));
  }, []);

  /* ==================================================== */
  /* CLEAR ALL WORKLOADS                                  */
  /* ==================================================== */

  const clearWorkloads = useCallback(() => {
    setConfiguration((previous) => ({
      ...previous,

      workloads: [],

      updatedAt: new Date().toISOString(),
    }));
  }, []);

  /* ==================================================== */
  /* RESET ENTIRE CONFIGURATION                           */
  /* ==================================================== */

  const resetConfiguration = useCallback(() => {
    setConfiguration(createDefaultConfiguration());

    setStorageError(null);
  }, []);

  /* ==================================================== */
  /* REAL-TIME WORKLOAD METRICS                           */
  /* ==================================================== */

  const metrics = useMemo(
    () => calculateWorkloadMetrics(workloads),
    [workloads]
  );

  /* ==================================================== */
  /* ACTIVE OPTIMIZATION STRATEGIES                       */
  /* ==================================================== */

  const activeStrategiesCount = useMemo(
    () => Object.values(settings).filter(Boolean).length,
    [settings]
  );

  /* ==================================================== */
  /* UNCONFIRMED AI FIELDS                                */
  /* ==================================================== */

  const unconfirmedFieldsCount = useMemo(
    () =>
      workloads.reduce(
        (total, workload) =>
          total + workload.inferredFields.length,
        0
      ),
    [workloads]
  );

  /* ==================================================== */
  /* VALIDATE ANALYSIS REQUEST                            */
  /* ==================================================== */

  const analysisValidation = useMemo(
    () =>
      optimizationRequestSchema.safeParse({
        workloads: workloads.map(
          extractWorkloadInput
        ),

        settings,
      }),
    [workloads, settings]
  );

  /* ==================================================== */
  /* DERIVED WORKSPACE STATE                              */
  /* ==================================================== */

  const hasWorkloads = workloads.length > 0;

  const canAddWorkload =
    workloads.length < MAX_WORKLOADS;

  const canAnalyze =
    analysisValidation.success &&
    unconfirmedFieldsCount === 0;

  /* ==================================================== */
  /* PREPARE BACKEND ANALYSIS PAYLOAD                     */
  /* ==================================================== */

  const getAnalysisPayload = useCallback(
    (): ActionResult<OptimizationRequest> => {
      if (!analysisValidation.success) {
        return {
          success: false,
          error:
            analysisValidation.error.issues[0]?.message ??
            "Invalid optimization configuration.",
        };
      }

      if (unconfirmedFieldsCount > 0) {
        return {
          success: false,
          error:
            "Review and confirm all AI-inferred fields before analysis.",
        };
      }

      return {
        success: true,
        data: analysisValidation.data,
      };
    },
    [
      analysisValidation,
      unconfirmedFieldsCount,
    ]
  );

  /* ==================================================== */
  /* CLEAR STORAGE WARNING                                */
  /* ==================================================== */

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  /* ==================================================== */
  /* PUBLIC HOOK API                                      */
  /* ==================================================== */

  return {
    // Configuration

    configuration,
    workloads,
    settings,

    // Workload actions

    addWorkload,
    updateWorkload,
    removeWorkload,
    duplicateWorkload,
    getWorkload,
    clearWorkloads,

    // AI inference actions

    confirmInferredField,
    confirmAllInferredFields,
    unconfirmedFieldsCount,

    // Optimization settings

    updateSettings,
    toggleStrategy,
    resetSettings,
    activeStrategiesCount,

    // Metrics

    metrics,

    // Workspace state

    hasWorkloads,
    canAddWorkload,
    canAnalyze,
    maxWorkloads: MAX_WORKLOADS,

    // Persistence

    isPersisted,
    storageError,
    dismissStorageError,

    // Analysis

    getAnalysisPayload,

    // Reset

    resetConfiguration,
  };
};

export default useWorkloads;