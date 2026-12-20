import { Button } from "../components/ui";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  X,
  HardDrive,
  ArrowUpRight,
  LockKeyhole,
  Zap,
  Cpu,
} from "lucide-react";

import { analyzeWorkloads, normalizeOptimizerError } from "../services/optimizerService";
import { Link, useNavigate } from "react-router-dom";

/* ====================================================== */
/* COMPONENTS                                             */
/* ====================================================== */

import OptimizerHero from "../components/optimizer/OptimizerHero";

import WorkloadConfiguration from "../components/optimizer/WorkloadConfiguration";

import WorkloadCollection from "../components/optimizer/WorkloadCollection";

import WorkloadSummary from "../components/optimizer/WorkloadSummary";

import OptimizationSettings from "../components/optimizer/OptimizationSettings";

import WorkloadTemplates from "../components/optimizer/WorkloadTemplates";

/* ====================================================== */
/* HOOKS                                                  */
/* ====================================================== */

import { useWorkloads } from "../hooks/useWorkloads";
import { useModelCatalog } from "../hooks/useModelCatalog";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

import type {
  WorkloadInput,
} from "../types/workload";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

/*
 * Enable after implementing the backend cost engine
 * and verifying the complete pricing catalog.
 */

const ANALYSIS_AVAILABLE = import.meta.env.VITE_ANALYSIS_ENABLED === "true";

type Workspace = ReturnType<typeof useWorkloads>;

interface Notification {
  message: string;
  error: boolean;
}

/* ====================================================== */
/* WORKSPACE BACKGROUND                                   */
/* ====================================================== */

const WorkspaceBackground = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
  >
    {/* Technical grid */}

    <div className="absolute inset-0 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] [background-size:48px_48px] [mask-image:linear-gradient(black,transparent_75%)]" />

    {/* Primary ambient glow */}

    <div className="absolute top-32 -left-48 size-[500px] rounded-full bg-primary/[0.035] blur-[140px]" />

    {/* Secondary ambient glow */}

    <div className="absolute top-[35%] -right-48 size-[500px] rounded-full bg-primary/[0.025] blur-[140px]" />

    {/* Top illumination */}

    <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent" />
  </div>
);

/* ====================================================== */
/* WORKSPACE TOOLBAR                                      */
/* ====================================================== */

interface WorkspaceToolbarProps {
  workspace: Workspace;
  onReset: () => void;
}

const WorkspaceToolbar = ({
  workspace,
  onReset,
}: WorkspaceToolbarProps) => (
  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface/60 p-4 sm:px-5">
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
        <HardDrive
          size={19}
          strokeWidth={1.6}
        />
      </div>

      <div>
        <p className="text-xs font-semibold">
          Your Optimization Workspace
        </p>

        <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
          <span
            className={`size-1.5 rounded-full ${
              workspace.isPersisted
                ? "bg-primary"
                : "bg-amber-400"
            }`}
          />

          {workspace.isPersisted
            ? "Saved locally"
            : "Local save unavailable"}
        </p>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-lg border border-border bg-background/40 px-3 py-2 font-mono text-[10px] text-muted">
        {workspace.workloads.length}/
        {workspace.maxWorkloads} WORKLOADS
      </span>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 text-xs text-muted transition-colors hover:border-primary/20 hover:text-primary"
      >
        <RotateCcw size={15} />

        Reset Workspace
      </button>
    </div>
  </div>
);

/* ====================================================== */
/* RESET CONFIRMATION                                     */
/* ====================================================== */

interface ResetConfirmationProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const ResetConfirmation = ({
  open,
  onCancel,
  onConfirm,
}: ResetConfirmationProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          role="group"
          aria-label="Confirm workspace reset"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  height: 0,
                }
          }
          animate={{
            opacity: 1,
            height: "auto",
          }}
          exit={{
            opacity: 0,
            height: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
          }}
          className="overflow-hidden"
        >
          <div className="mt-4 rounded-2xl border border-red-400/20 bg-red-400/5 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={21}
                className="shrink-0 text-red-300"
              />

              <div>
                <h3 className="text-sm font-semibold text-red-300">
                  Reset your workspace?
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-muted">
                  All saved workloads and current
                  configuration changes will be
                  removed. Optimization settings
                  will return to their defaults.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
              <Button variant="danger" size="sm" onClick={onConfirm} leftIcon={<RotateCcw size={15} />}>
                Reset Workspace
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ====================================================== */
/* STORAGE NOTICE                                         */
/* ====================================================== */

const StorageNotice = ({
  workspace,
}: {
  workspace: Workspace;
}) => {
  if (!workspace.storageError) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mt-4 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4"
    >
      <AlertCircle
        size={18}
        className="shrink-0 text-amber-300"
      />

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-amber-300">
          Local Storage Notice
        </p>

        <p className="mt-2 text-xs leading-relaxed text-muted">
          {workspace.storageError}
        </p>
      </div>

      <button
        type="button"
        aria-label="Dismiss storage notice"
        onClick={
          workspace.dismissStorageError
        }
        className="rounded-md p-1 text-muted hover:text-foreground"
      >
        <X size={16} />
      </button>
    </div>
  );
};

/* ====================================================== */
/* TRUST PANEL                                            */
/* ====================================================== */

const TrustPanel = () => (
  <section
    aria-label="Calculation transparency"
    className="relative isolate overflow-hidden rounded-2xl border border-border bg-surface/50 p-5"
  >
    {/* Ambient glow */}

    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-full bg-primary/5 blur-3xl"
    />

    <div className="flex items-center gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
        <ShieldCheck size={20} />
      </div>

      <div>
        <h3 className="text-sm font-semibold">
          Built on Transparency
        </h3>

        <p className="mt-1 text-[10px] text-muted">
          Understand every calculation
        </p>
      </div>
    </div>

    <div className="mt-5 space-y-3">
      {[
        {
          icon: Cpu,
          label: "Source-linked model pricing",
        },
        {
          icon: Zap,
          label: "Deterministic cost calculations",
        },
        {
          icon: LockKeyhole,
          label: "No account or API key required",
        },
      ].map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-2.5 text-[11px] text-muted"
        >
          <item.icon
            size={15}
            className="shrink-0 text-primary"
          />

          {item.label}
        </div>
      ))}
    </div>

    <Link
      to="/methodology"
      className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs font-medium text-primary"
    >
      View Our Methodology

      <ArrowUpRight size={15} />
    </Link>
  </section>
);

/* ====================================================== */
/* WORKSPACE BRANDING                                     */
/* ====================================================== */

const WorkspaceBranding = () => (
  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
    <div className="flex items-center gap-3">
      <img
        src={`${import.meta.env.BASE_URL}logo.png`}
        alt="TokenWise"
        className="h-9 w-auto object-contain"
      />

      <div className="h-7 w-px bg-border" />

      <p className="text-xs text-muted">
        Spend Less. Build More.
      </p>
    </div>

    <span className="font-mono text-[10px] tracking-widest text-muted">
      TOKENWISE / OPTIMIZATION WORKSPACE
    </span>
  </div>
);

/* ====================================================== */
/* FLOATING NOTIFICATION                                  */
/* ====================================================== */

interface WorkspaceNotificationProps {
  notification: Notification | null;
  onDismiss: () => void;
}

const WorkspaceNotification = ({
  notification,
  onDismiss,
}: WorkspaceNotificationProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          role={
            notification.error
              ? "alert"
              : "status"
          }
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 15,
                  scale: 0.98,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: reduceMotion ? 0 : 10,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
            ease,
          }}
          className={`fixed right-4 bottom-5 left-4 z-50 flex items-center gap-3 rounded-2xl border bg-surface p-4 shadow-2xl sm:right-6 sm:left-auto sm:w-[380px] ${
            notification.error
              ? "border-red-400/25"
              : "border-primary/25"
          }`}
        >
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${
              notification.error
                ? "border-red-400/20 bg-red-400/5 text-red-300"
                : "border-primary/20 bg-primary/5 text-primary"
            }`}
          >
            {notification.error ? (
              <AlertCircle size={20} />
            ) : (
              <CheckCircle2 size={20} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold">
              {notification.error
                ? "Action Required"
                : "Workspace Updated"}
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              {notification.message}
            </p>
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            className="rounded-lg p-2 text-muted transition-colors hover:text-foreground"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ====================================================== */
/* MAIN OPTIMIZER PAGE                                    */
/* ====================================================== */

const Optimizer = () => {
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  const reduceMotion = useReducedMotion();

  const workspace = useWorkloads();
  const catalog = useModelCatalog();
  const models = catalog.isReady ? catalog.models : [];

  /* ---------------------------------------------------- */
  /* REFERENCES                                           */
  /* ---------------------------------------------------- */

  const configurationRef =
    useRef<HTMLDivElement>(null);

  const templatesRef =
    useRef<HTMLDivElement>(null);

  /* ---------------------------------------------------- */
  /* STATES                                               */
  /* ---------------------------------------------------- */

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [selectedTemplate, setSelectedTemplate] =
    useState<Partial<WorkloadInput> | null>(
      null
    );

  const [workspaceVersion, setWorkspaceVersion] =
    useState(0);

  const [confirmReset, setConfirmReset] =
    useState(false);

  const [notification, setNotification] =
    useState<Notification | null>(null);

  const [analysisError, setAnalysisError] =
    useState<string | null>(null);

  /* ---------------------------------------------------- */
  /* CURRENT EDITING WORKLOAD                             */
  /* ---------------------------------------------------- */

  const editingWorkload =
    workspace.workloads.find(
      (workload) =>
        workload.id === editingId
    );

  /* ---------------------------------------------------- */
  /* NOTIFICATIONS                                        */
  /* ---------------------------------------------------- */

  const showMessage = (
    message: string,
    error = false
  ) => {
    setNotification({
      message,
      error,
    });
  };

  /* ---------------------------------------------------- */
  /* SCROLL TO CONFIGURATION                              */
  /* ---------------------------------------------------- */

  const scrollToConfiguration = () => {
    configurationRef.current?.scrollIntoView({
      behavior: reduceMotion
        ? "instant"
        : "smooth",

      block: "start",
    });
  };

  /* ---------------------------------------------------- */
  /* SCROLL TO TEMPLATES                                  */
  /* ---------------------------------------------------- */

  const scrollToTemplates = () => {
    templatesRef.current?.scrollIntoView({
      behavior: reduceMotion
        ? "instant"
        : "smooth",

      block: "start",
    });
  };

  /* ---------------------------------------------------- */
  /* ADD WORKLOAD                                         */
  /* ---------------------------------------------------- */

  const handleAdd = () => {
    if (!workspace.canAddWorkload) {
      showMessage(
        "Maximum workload limit reached.",
        true
      );

      return;
    }

    setEditingId(null);

    setSelectedTemplate(null);

    setAnalysisError(null);

    setWorkspaceVersion(
      (previous) => previous + 1
    );

    scrollToConfiguration();
  };

  /* ---------------------------------------------------- */
  /* SELECT TEMPLATE                                      */
  /* ---------------------------------------------------- */

  const handleTemplateSelect = (
    template: Partial<WorkloadInput>
  ) => {
    if (!workspace.canAddWorkload) {
      showMessage(
        "Maximum workload limit reached.",
        true
      );

      return;
    }

    setEditingId(null);

    setAnalysisError(null);

    setSelectedTemplate({
      ...template,
    });

    /*
     * Remount WorkloadConfiguration so that
     * WorkloadForm receives fresh initial values.
     */

    setWorkspaceVersion(
      (previous) => previous + 1
    );

    scrollToConfiguration();

    showMessage(
      "Template loaded. Review the configuration and select your AI model."
    );
  };

  /* ---------------------------------------------------- */
  /* CLEAR TEMPLATE                                       */
  /* ---------------------------------------------------- */

  const handleTemplateClear = () => {
    setSelectedTemplate(null);
  };

  /* ---------------------------------------------------- */
  /* EDIT WORKLOAD                                        */
  /* ---------------------------------------------------- */

  const handleEdit = (id: string) => {
    setSelectedTemplate(null);

    setAnalysisError(null);

    setEditingId(id);

    setWorkspaceVersion(
      (previous) => previous + 1
    );

    scrollToConfiguration();
  };

  /* ---------------------------------------------------- */
  /* CANCEL EDIT                                          */
  /* ---------------------------------------------------- */

  const handleCancelEdit = () => {
    setEditingId(null);

    setSelectedTemplate(null);

    setWorkspaceVersion(
      (previous) => previous + 1
    );
  };

  /* ---------------------------------------------------- */
  /* DUPLICATE WORKLOAD                                   */
  /* ---------------------------------------------------- */

  const handleDuplicate = (id: string) => {
    const result =
      workspace.duplicateWorkload(id);

    if (!result.success) {
      showMessage(result.error, true);

      return;
    }

    setAnalysisError(null);

    showMessage(
      "Workload duplicated successfully."
    );
  };

  /* ---------------------------------------------------- */
  /* DELETE WORKLOAD                                      */
  /* ---------------------------------------------------- */

  const handleDelete = (id: string) => {
    workspace.removeWorkload(id);

    setAnalysisError(null);

    if (editingId === id) {
      handleCancelEdit();
    }

    showMessage(
      "Workload removed successfully."
    );
  };

  /* ---------------------------------------------------- */
  /* CONFIRM AI VALUES                                    */
  /* ---------------------------------------------------- */

  const handleConfirm = (id: string) => {
    workspace.confirmAllInferredFields(id);

    setAnalysisError(null);

    if (editingId === id) {
      setWorkspaceVersion(
        (previous) => previous + 1
      );
    }

    showMessage(
      "AI-inferred values confirmed."
    );
  };

  /* ---------------------------------------------------- */
  /* RESET WORKSPACE                                      */
  /* ---------------------------------------------------- */

  const handleReset = () => {
    workspace.resetConfiguration();

    setEditingId(null);

    setSelectedTemplate(null);

    setConfirmReset(false);

    setAnalysisError(null);

    setWorkspaceVersion(
      (previous) => previous + 1
    );

    showMessage(
      "Workspace reset successfully."
    );
  };

  /* ---------------------------------------------------- */
  /* ANALYZE COSTS                                        */
  /* ---------------------------------------------------- */

  const handleCancelAnalysis = () => {
    pending.current?.abort();
    pending.current = null;
    setIsAnalyzing(false);
    setAnalysisError("Stopped waiting for the report. The server may still finish saving it.");
  };

  const handleAnalyze = async () => {
    if (!ANALYSIS_AVAILABLE || pending.current) return;
    setAnalysisError(null);

    const result =
      workspace.getAnalysisPayload();

    if (!result.success) {
      setAnalysisError(result.error);

      return;
    }

    if (!catalog.isReady || result.data.workloads.some(w => !catalog.getModel(w.provider, w.modelId))) {
      setAnalysisError("Load the current backend catalog and select a supported model for every workload.");
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    setIsAnalyzing(true);
    try {
      const { reportId } = await analyzeWorkloads(result.data, controller.signal);
      if (!controller.signal.aborted) navigate("/results/" + encodeURIComponent(reportId));
    } catch (error) {
      if (!controller.signal.aborted && pending.current === controller) {
        const normalized = normalizeOptimizerError(error);
        const firstDetail = Object.values(normalized.details ?? {})[0]?.[0];
        setAnalysisError(firstDetail ? `${normalized.message} ${firstDetail}` : normalized.message);
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        if (!controller.signal.aborted) setIsAnalyzing(false);
      }
    }
  };

  return (
    <section className="relative isolate min-h-screen overflow-hidden">
      {/* Ambient workspace background */}

      <WorkspaceBackground />

      {/* Optimizer hero */}

      <OptimizerHero currentStep={1} />

      {/* Main workspace */}

      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                y: 20,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.5,
          ease,
        }}
        className="mx-auto max-w-[1440px] px-4 pt-6 pb-24 sm:px-6 lg:px-10"
      >
        {/* Workspace toolbar */}

        <WorkspaceToolbar
          workspace={workspace}
          onReset={() =>
            setConfirmReset(true)
          }
        />

        {/* Reset confirmation */}

        <ResetConfirmation
          open={confirmReset}
          onCancel={() =>
            setConfirmReset(false)
          }
          onConfirm={handleReset}
        />

        {/* Storage notice */}

        <StorageNotice
          workspace={workspace}
        />

        {/* Main workspace grid */}

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
          {/* ========================================== */}
          {/* LEFT COLUMN                                */}
          {/* ========================================== */}

          <div className="min-w-0 space-y-8">
            {/* Workload configuration */}

            <div
              ref={configurationRef}
              className="scroll-mt-28"
            >
              <WorkloadConfiguration
                key={workspaceVersion}
                workspace={workspace}
                editingWorkload={
                  editingWorkload
                }
                selectedTemplate={
                  selectedTemplate
                }
                onTemplateClear={
                  handleTemplateClear
                }
                onCancelEdit={
                  handleCancelEdit
                }
                onMessage={showMessage}
              />
            </div>

            {/* Saved workload collection */}

            <WorkloadCollection
              workspace={workspace}
              models={models}
              onAdd={handleAdd}
              onEdit={handleEdit}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onConfirm={handleConfirm}
              onBrowseTemplates={
                scrollToTemplates
              }
            />

            {/* Workload template library */}

            <div
              ref={templatesRef}
              className="scroll-mt-28"
            >
              <WorkloadTemplates
                disabled={
                  !workspace.canAddWorkload
                }
                onSelect={
                  handleTemplateSelect
                }
              />
            </div>

            {/* OptimizationInsights will be added here */}
          </div>

          {/* ========================================== */}
          {/* RIGHT COLUMN                               */}
          {/* ========================================== */}

          <aside
            aria-label="Optimization overview"
            className="min-w-0 space-y-6"
          >
            {/* Workload summary */}

            <WorkloadSummary
              catalog={catalog}
              onCancelAnalysis={handleCancelAnalysis}
              workloads={
                workspace.workloads
              }
              metrics={
                workspace.metrics
              }
              settings={
                workspace.settings
              }
              canAnalyze={
                workspace.canAnalyze
              }
              unconfirmedFieldsCount={
                workspace.unconfirmedFieldsCount
              }
              analysisAvailable={
                ANALYSIS_AVAILABLE
              }
              isAnalyzing={isAnalyzing}
              analysisError={
                analysisError
              }
              onAnalyze={
                handleAnalyze
              }
            />

            {import.meta.env.DEV && (
              <Link to="/results/demo" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
                Preview results with sample data <ArrowUpRight size={16} />
              </Link>
            )}

            {/* Optimization settings */}

            <OptimizationSettings
              models={models}
              settings={
                workspace.settings
              }
              workloads={
                workspace.workloads
              }
              onToggle={
                workspace.toggleStrategy
              }
              onReset={
                workspace.resetSettings
              }
            />

            {/* Transparency panel */}

            <TrustPanel />
          </aside>
        </div>

        {/* Bottom workspace branding */}

        <WorkspaceBranding />
      </motion.div>

      {/* Floating notifications */}

      <WorkspaceNotification
        notification={notification}
        onDismiss={() =>
          setNotification(null)
        }
      />
    </section>
  );
};

export default Optimizer;
