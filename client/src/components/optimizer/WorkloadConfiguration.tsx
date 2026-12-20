import { useState } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  Sparkles,
  SlidersHorizontal,
  Layers3,
  CheckCircle2,
  LockKeyhole,
  LayoutTemplate,
  X,
} from "lucide-react";

import AIWorkloadInput from "./AIWorkloadInput";
import WorkloadForm from "./WorkloadForm";

import type { useWorkloads } from "../../hooks/useWorkloads";

import type {
  Workload,
  WorkloadInput,
  InputMode,
  AIInference,
} from "../../types/workload";
import type { AIReviewBatch } from "../../schemas/aiIntakeBatchSchema";

import {
  DEFAULT_WORKLOAD,
} from "../../constants/workloadConstants";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

type Workspace = ReturnType<typeof useWorkloads>;

interface WorkloadConfigurationProps {
  workspace: Workspace;

  editingWorkload?: Workload;

  selectedTemplate?: Partial<WorkloadInput> | null;

  onTemplateClear: () => void;

  onCancelEdit: () => void;

  onMessage: (
    message: string,
    error?: boolean
  ) => void;
}

interface InputModeSelectorProps {
  mode: InputMode;
  onChange: (mode: InputMode) => void;
}

/* ====================================================== */
/* WORKLOAD INPUT EXTRACTOR                               */
/* ====================================================== */

const getWorkloadInput = (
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
/* INPUT MODE SELECTOR                                    */
/* ====================================================== */

const InputModeSelector = ({
  mode,
  onChange,
}: InputModeSelectorProps) => {
  const reduceMotion = useReducedMotion();

  const options = [
    {
      value: "ai" as const,
      icon: Sparkles,
      title: "AI-Assisted",
      description:
        "Describe your workload naturally",
      badge: "RECOMMENDED",
    },

    {
      value: "manual" as const,
      icon: SlidersHorizontal,
      title: "Manual Configuration",
      description:
        "Configure every parameter yourself",
      badge: "FULL CONTROL",
    },
  ];

  return (
    <div
      role="group"
      aria-label="Workload input method"
      className="grid gap-3 sm:grid-cols-2"
    >
      {options.map((option) => {
        const active = mode === option.value;

        const Icon = option.icon;

        return (
          <motion.button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-controls="workload-input-panel"
            onClick={() => onChange(option.value)}
            whileHover={
              reduceMotion
                ? undefined
                : { y: -3 }
            }
            whileTap={
              reduceMotion
                ? undefined
                : { scale: 0.98 }
            }
            className={`group relative isolate min-w-0 overflow-hidden rounded-2xl border p-5 text-left transition-colors ${
              active
                ? "border-primary/30 shadow-[0_4px_0_#C2F52710]"
                : "border-border bg-background/40 hover:border-primary/15"
            }`}
          >
            {/* Active background */}

            {active && (
              <motion.div
                aria-hidden="true"
                layoutId={
                  reduceMotion
                    ? undefined
                    : "optimizer-input-mode"
                }
                className="pointer-events-none absolute inset-0 -z-10 rounded-2xl bg-linear-to-br from-primary/8 to-transparent"
              />
            )}

            {/* Ambient glow */}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-primary/5 opacity-0 blur-3xl transition-opacity group-hover:opacity-100"
            />

            {/* Icon */}

            <div className="flex items-start justify-between gap-3">
              <div
                className={`flex size-12 shrink-0 items-center justify-center rounded-xl border ${
                  active
                    ? "border-primary/25 bg-primary/5 text-primary shadow-[0_3px_0_#C2F52710]"
                    : "border-border bg-surface text-muted"
                }`}
              >
                <Icon
                  size={23}
                  strokeWidth={1.6}
                />
              </div>

              {active && (
                <CheckCircle2
                  size={18}
                  className="text-primary"
                />
              )}
            </div>

            <h3 className="mt-4 font-display text-sm font-semibold">
              {option.title}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              {option.description}
            </p>

            <span
              className={`mt-4 inline-flex rounded-md border px-2 py-1 font-mono text-[8px] tracking-wide ${
                active
                  ? "border-primary/15 bg-primary/5 text-primary"
                  : "border-border text-muted"
              }`}
            >
              {option.badge}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};

/* ====================================================== */
/* TEMPLATE NOTIFICATION                                  */
/* ====================================================== */

const TemplateNotification = ({
  template,
  onClear,
}: {
  template: Partial<WorkloadInput>;
  onClear: () => void;
}) => (
  <div className="mb-6 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary">
      <LayoutTemplate size={19} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-semibold text-primary">
        Workload Template Loaded
      </p>

      <p className="mt-1 break-words text-sm font-medium">
        {template.name ?? "Selected Template"}
      </p>

      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        Review the predefined values and select
        your actual AI provider and model before
        saving this workload.
      </p>
    </div>

    <button
      type="button"
      aria-label="Clear selected template"
      onClick={onClear}
      className="rounded-lg p-2 text-muted transition-colors hover:bg-white/5 hover:text-foreground"
    >
      <X size={16} />
    </button>
  </div>
);

/* ====================================================== */
/* MAIN WORKLOAD CONFIGURATION                            */
/* ====================================================== */

const WorkloadConfiguration = ({
  workspace,
  editingWorkload,
  selectedTemplate,
  onTemplateClear,
  onCancelEdit,
  onMessage,
}: WorkloadConfigurationProps) => {
  const [mode, setMode] = useState<InputMode>(
    selectedTemplate ? "manual" : "ai"
  );

  const [batch, setBatch] = useState<AIReviewBatch | null>(null);
  const [draftIndex, setDraftIndex] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const aiResult = batch?.workloads[draftIndex] ?? null;

  const clearBatch = () => {
    setBatch(null);
    setDraftIndex(0);
    setSavedCount(0);
  };

  const [formVersion, setFormVersion] =
    useState(0);

  const activeMode =
    editingWorkload ||
    aiResult ||
    selectedTemplate
      ? "manual"
      : mode;

  /* ---------------------------------------------------- */
  /* AI EXTRACTION                                        */
  /* ---------------------------------------------------- */

  const handleAIExtraction = (
    result: AIReviewBatch
  ) => {
    onTemplateClear();

    setBatch(result);
    setDraftIndex(0);
    setSavedCount(0);

    setMode("manual");

    setFormVersion(
      (previous) => previous + 1
    );

    onMessage(
      `${result.workloads.length} workload(s) extracted. Review each draft before saving.`
    );
  };

  /* ---------------------------------------------------- */
  /* CHANGE INPUT MODE                                    */
  /* ---------------------------------------------------- */

  const handleModeChange = (
    nextMode: InputMode
  ) => {
    if (
      nextMode === mode &&
      !aiResult &&
      !selectedTemplate
    ) {
      return;
    }

    onTemplateClear();

    clearBatch();

    setMode(nextMode);

    setFormVersion(
      (previous) => previous + 1
    );
  };

  /* ---------------------------------------------------- */
  /* CLEAR TEMPLATE                                       */
  /* ---------------------------------------------------- */

  const handleClearTemplate = () => {
    onTemplateClear();

    clearBatch();

    setMode("manual");

    setFormVersion(
      (previous) => previous + 1
    );
  };

  /* ---------------------------------------------------- */
  /* CANCEL CONFIGURATION                                 */
  /* ---------------------------------------------------- */

  const handleCancel = () => {
    if (editingWorkload) {
      onCancelEdit();
      return;
    }

    if (batch && !window.confirm("Discard the remaining unsaved AI drafts? Saved workloads will be kept.")) return;

    onTemplateClear();

    clearBatch();

    setMode("ai");

    setFormVersion(
      (previous) => previous + 1
    );
  };

  /* ---------------------------------------------------- */
  /* SAVE WORKLOAD                                        */
  /* ---------------------------------------------------- */

  const handleSubmit = (
    input: WorkloadInput,
    inferredFields: AIInference[]
  ): boolean => {
    /* Update existing workload */

    if (editingWorkload) {
      const result = workspace.updateWorkload(
        editingWorkload.id,
        input
      );

      if (!result.success) {
        onMessage(result.error, true);

        return false;
      }

      /*
       * Confirm AI fields reviewed inside the form.
       * This uses the existing useWorkloads API.
       */

      const remainingFields = new Set(
        inferredFields.map(
          (inference) => inference.field
        )
      );

      for (
        const inference of
        editingWorkload.inferredFields
      ) {
        if (
          !remainingFields.has(inference.field)
        ) {
          workspace.confirmInferredField(
            editingWorkload.id,
            inference.field
          );
        }
      }

      onMessage(
        "Workload updated successfully."
      );

      onCancelEdit();

      return true;
    }

    /* Prevent exceeding workload limit */

    if (!workspace.canAddWorkload) {
      onMessage(
        "Maximum workload limit reached.",
        true
      );

      return false;
    }

    /* Add new workload */

    const result = workspace.addWorkload(
      input,
      {
        source: aiResult
          ? "ai"
          : "manual",

        inferredFields: aiResult
          ? inferredFields
          : [],
      }
    );

    if (!result.success) {
      onMessage(result.error, true);

      return false;
    }

    onTemplateClear();

    setMode("manual");

    if (batch && aiResult) {
      if (draftIndex + 1 < batch.workloads.length) {
        setSavedCount(count => count + 1);
        setDraftIndex(index => index + 1);
        onMessage("Workload saved. Review the next AI draft.");
      } else {
        onMessage(`AI review complete. ${savedCount + 1} workload(s) saved.`);
        clearBatch();
      }
    } else {
      onMessage("Workload added successfully.");
    }

    setFormVersion(previous => previous + 1);
    return true;
  };

  /* ---------------------------------------------------- */
  /* INITIAL FORM VALUES                                  */
  /* ---------------------------------------------------- */

  const initialValue: Partial<WorkloadInput> =
    editingWorkload
      ? getWorkloadInput(editingWorkload)
      : aiResult
        ? aiResult.values
        : selectedTemplate
          ? {
              ...selectedTemplate,

              // Users must select their actual provider
              // and model before saving a template.

              provider: undefined,
              modelId: undefined,
            }
          : DEFAULT_WORKLOAD;

  /* ---------------------------------------------------- */
  /* DYNAMIC HEADER                                       */
  /* ---------------------------------------------------- */

  const title = editingWorkload
    ? "Edit Workload"
    : aiResult
      ? "Review AI Configuration"
      : selectedTemplate
        ? "Customize Your Template"
        : "Configure Your Workload";

  const description = editingWorkload
    ? "Update your existing workload parameters."
    : aiResult
      ? "Verify extracted information and complete missing fields."
      : selectedTemplate
        ? "Customize the predefined values to match your infrastructure."
        : "Define your AI usage and infrastructure requirements.";

  return (
    <section
      id="workload-configuration"
      aria-label="Workload configuration"
      className="relative isolate min-w-0 scroll-mt-28 overflow-hidden rounded-[28px] border border-white/10 bg-surface/70 shadow-[0_20px_60px_#00000025]"
    >
      {/* Top illumination */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-primary/35 to-transparent"
      />

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5 sm:p-7">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary shadow-[0_4px_0_#C2F52710]">
            {editingWorkload ? (
              <SlidersHorizontal
                size={23}
                strokeWidth={1.6}
              />
            ) : selectedTemplate ? (
              <LayoutTemplate
                size={23}
                strokeWidth={1.6}
              />
            ) : aiResult ? (
              <Sparkles
                size={23}
                strokeWidth={1.6}
              />
            ) : (
              <Layers3
                size={23}
                strokeWidth={1.6}
              />
            )}
          </div>

          <div className="min-w-0">
            <p className="font-mono text-[9px] tracking-widest text-primary uppercase">
              Configuration Workspace
            </p>

            <h2 className="mt-1 font-display text-xl font-semibold tracking-tight sm:text-2xl">
              {title}
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              {description}
            </p>
          </div>
        </div>

        {editingWorkload && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 text-xs text-muted transition-colors hover:text-foreground"
          >
            <X size={15} />

            Cancel Editing
          </button>
        )}
      </div>

      {/* Workspace content */}

      <div className="p-4 sm:p-7">
        {/* Selected template */}

        {selectedTemplate && !editingWorkload && (
          <TemplateNotification
            template={selectedTemplate}
            onClear={handleClearTemplate}
          />
        )}

        {/* Input mode selector */}

        {!editingWorkload &&
          !aiResult &&
          !selectedTemplate && (
            <InputModeSelector
              mode={mode}
              onChange={handleModeChange}
            />
          )}

        {batch && aiResult && !editingWorkload && (
          <div className="mb-6 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] text-primary">AI DRAFT {draftIndex + 1} / {batch.workloads.length}</p>
                <h3 className="mt-1 font-display text-base font-semibold">{aiResult.values.name || "Unnamed workload"}</h3>
                <p className="mt-1 text-xs text-muted">{savedCount} saved · {batch.workloads.length - draftIndex} remaining</p>
              </div>
              <button type="button"
                onClick={() => {
                  if (!window.confirm("Skip this unsaved draft?")) return;
                  if (draftIndex + 1 < batch.workloads.length) {
                    setDraftIndex(index => index + 1);
                  } else {
                    onMessage(`AI review complete. ${savedCount} workload(s) saved.`);
                    clearBatch();
                  }
                  setFormVersion(version => version + 1);
                }}
                className="rounded-lg border border-border px-3 py-2 text-xs text-muted hover:text-foreground">
                Skip Draft
              </button>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-background">
              <div className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${100 * draftIndex / batch.workloads.length}%` }} />
            </div>
            {!workspace.canAddWorkload && (
              <p role="alert" className="mt-3 text-xs text-amber-300">Workspace is full. Delete a saved workload below to continue reviewing, or cancel remaining drafts.</p>
            )}
            {batch.warnings.length > 0 && (
              <ul className="mt-3 space-y-2 text-xs text-muted">
                {batch.warnings.map((warning, index) => <li key={index}>{warning}</li>)}
              </ul>
            )}
            <p className="mt-3 text-[11px] text-muted">Review all reported and inferred values. Drafts are temporary; keep this workspace open until review is complete.</p>
          </div>
        )}

        {/* Configuration form */}

        <div
          id="workload-input-panel"
          className={
            editingWorkload ||
            aiResult ||
            selectedTemplate
              ? ""
              : "mt-7"
          }
        >
          {activeMode === "ai" ? (
            <AIWorkloadInput
              onExtracted={handleAIExtraction}
              onManual={() =>
                handleModeChange("manual")
              }
              disabled={
                !workspace.canAddWorkload
              }
            />
          ) : (
            <WorkloadForm
              key={
                editingWorkload?.id ??
                `form-${formVersion}`
              }
              initialValue={initialValue}
              initialInferences={
                editingWorkload?.inferredFields ??
                aiResult?.inferredFields ??
                []
              }
              editing={
                Boolean(editingWorkload)
              }
              aiMode={
                Boolean(aiResult) ||
                editingWorkload?.source === "ai"
              }
              canAdd={
                workspace.canAddWorkload
              }
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          )}
        </div>

        {/* Privacy notice */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-border bg-background/40 p-4">
          <LockKeyhole
            size={17}
            className="mt-0.5 shrink-0 text-primary"
          />

          <p className="text-[11px] leading-relaxed text-muted">
            Saved workload configurations remain
            in your browser. AI-assisted extraction
            sends your description to the extraction
            service. Do not include API keys,
            credentials or confidential information.
          </p>
        </div>
      </div>
    </section>
  );
};

export default WorkloadConfiguration;
