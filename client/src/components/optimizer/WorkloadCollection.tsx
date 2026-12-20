import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  Layers3,
  Plus,
  AlertCircle,
  LayoutTemplate,
  ArrowUpRight,
} from "lucide-react";

import WorkloadCard from "./WorkloadCard";
import type { ModelCatalogEntry } from "../../types/workload";

import type { useWorkloads } from "../../hooks/useWorkloads";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

type Workspace = ReturnType<typeof useWorkloads>;

interface WorkloadCollectionProps {
  workspace: Workspace;
  models: ModelCatalogEntry[];

  onAdd: () => void;

  onEdit: (id: string) => void;

  onDuplicate: (id: string) => void;

  onDelete: (id: string) => void;

  onConfirm: (id: string) => void;

  onBrowseTemplates: () => void;
}

interface EmptyWorkloadsProps {
  onAdd: () => void;
  onBrowseTemplates: () => void;
}

/* ====================================================== */
/* EMPTY WORKLOAD STATE                                   */
/* ====================================================== */

const EmptyWorkloads = ({
  onAdd,
  onBrowseTemplates,
}: EmptyWorkloadsProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative isolate overflow-hidden rounded-[24px] border border-dashed border-border bg-background/40 px-6 py-12 text-center">
      {/* Technical grid */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      {/* Ambient glow */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 -z-10 size-40 -translate-x-1/2 rounded-full bg-primary/5 blur-[60px]"
      />

      {/* Layered 3D emblem */}

      <div
        aria-hidden="true"
        className="relative mx-auto size-24"
        style={{ perspective: 700 }}
      >
        {/* Depth layer */}

        <div className="absolute inset-x-2 top-4 bottom-0 rotate-12 rounded-2xl border border-primary/10 bg-primary/5" />

        {/* Middle layer */}

        <div className="absolute inset-x-1 top-2 bottom-2 -rotate-6 rounded-2xl border border-primary/15 bg-surface" />

        {/* Main layer */}

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -5, 0],
                }
          }
          transition={{
            duration: 3,
            repeat: 2,
            ease: "easeInOut",
          }}
          className="absolute inset-0 bottom-3 flex items-center justify-center rounded-2xl border border-primary/25 bg-linear-to-br from-surface to-background text-primary shadow-[0_5px_0_#C2F52710]"
        >
          <Layers3
            size={36}
            strokeWidth={1.4}
          />
        </motion.div>
      </div>

      {/* Content */}

      <h3 className="mt-6 font-display text-lg font-semibold">
        No workloads configured yet
      </h3>

      <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-muted">
        Add your first AI workload or choose a
        ready-to-use template to begin optimizing
        your AI infrastructure costs.
      </p>

      {/* Actions */}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <motion.button
          type="button"
          onClick={onAdd}
          whileHover={
            reduceMotion
              ? undefined
              : { y: -2 }
          }
          whileTap={
            reduceMotion
              ? undefined
              : { scale: 0.98 }
          }
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          <Plus size={16} />

          Add First Workload
        </motion.button>

        <button
          type="button"
          onClick={onBrowseTemplates}
          className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface/60 px-5 text-xs font-medium text-muted transition-colors hover:border-primary/20 hover:text-primary"
        >
          <LayoutTemplate size={15} />

          Browse Templates

          <ArrowUpRight
            size={14}
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
          />
        </button>
      </div>
    </div>
  );
};

/* ====================================================== */
/* MAIN WORKLOAD COLLECTION                               */
/* ====================================================== */

const WorkloadCollection = ({
  workspace,
  models,
  onAdd,
  onEdit,
  onDuplicate,
  onDelete,
  onConfirm,
  onBrowseTemplates,
}: WorkloadCollectionProps) => {
  const reduceMotion = useReducedMotion();

  const workloadCount =
    workspace.workloads.length;

  const capacityPercentage =
    workspace.maxWorkloads > 0
      ? Math.min(
          100,
          (workloadCount /
            workspace.maxWorkloads) *
            100
        )
      : 0;

  return (
    <section
      id="workload-collection"
      aria-labelledby="workload-collection-heading"
      className="min-w-0 scroll-mt-28 space-y-5"
    >
      {/* Collection header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers3
              size={17}
              className="text-primary"
            />

            <span className="font-mono text-[10px] tracking-widest text-primary uppercase">
              Workload Collection
            </span>
          </div>

          <h2
            id="workload-collection-heading"
            className="mt-2 font-display text-2xl font-semibold tracking-tight"
          >
            Your Workloads

            <span className="ml-3 align-middle font-mono text-sm text-muted">
              ({workloadCount})
            </span>
          </h2>

          <p className="mt-2 text-xs text-muted">
            Manage and review your AI infrastructure.
          </p>
        </div>

        <motion.button
          type="button"
          disabled={!workspace.canAddWorkload}
          onClick={onAdd}
          whileHover={
            reduceMotion ||
            !workspace.canAddWorkload
              ? undefined
              : { y: -2 }
          }
          whileTap={
            reduceMotion ||
            !workspace.canAddWorkload
              ? undefined
              : { scale: 0.98 }
          }
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={16} />

          Add Workload
        </motion.button>
      </div>

      {/* Capacity indicator */}

      {workloadCount > 0 && (
        <div className="rounded-xl border border-border bg-surface/50 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-muted">
              Workspace Capacity
            </span>

            <span className="font-mono text-xs font-medium text-primary">
              {workloadCount}/
              {workspace.maxWorkloads}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Workload capacity"
            aria-valuemin={0}
            aria-valuemax={
              workspace.maxWorkloads
            }
            aria-valuenow={workloadCount}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5"
          >
            <motion.div
              initial={false}
              animate={{
                width: `${capacityPercentage}%`,
              }}
              transition={{
                duration: reduceMotion
                  ? 0
                  : 0.4,
              }}
              className="h-full rounded-full bg-linear-to-r from-primary/50 to-primary"
            />
          </div>
        </div>
      )}

      {/* Maximum workload notice */}

      {!workspace.canAddWorkload && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4"
        >
          <AlertCircle
            size={17}
            className="shrink-0 text-amber-300"
          />

          <p className="text-xs leading-relaxed text-amber-300">
            Maximum of {workspace.maxWorkloads} workloads
            reached. Remove an existing workload
            to add another.
          </p>
        </div>
      )}

      {/* Workload cards */}

      {workloadCount === 0 ? (
        <EmptyWorkloads
          onAdd={onAdd}
          onBrowseTemplates={onBrowseTemplates}
        />
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {workspace.workloads.map(
              (workload) => (
                <WorkloadCard
                  key={workload.id}
                  workload={workload}
                  models={models}
                  canDuplicate={
                    workspace.canAddWorkload
                  }
                  onEdit={() =>
                    onEdit(workload.id)
                  }
                  onDuplicate={() =>
                    onDuplicate(workload.id)
                  }
                  onDelete={() =>
                    onDelete(workload.id)
                  }
                  onConfirm={() =>
                    onConfirm(workload.id)
                  }
                />
              )
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
};

export default WorkloadCollection;
