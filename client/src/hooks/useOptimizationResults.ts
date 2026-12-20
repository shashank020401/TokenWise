import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  getOptimizationReport,
  generatePublicReport,
  submitLeadCapture,
  normalizeOptimizerError,
  OptimizerServiceError,
} from "../services/optimizerService";

import type {
  OptimizationResultsState,
  OptimizationReport,
  OptimizationApiError,
  ShareReportRequest,
  ShareReportResponse,
  LeadCaptureRequest,
  LeadCaptureResponse,
} from "../types/results";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface UseOptimizationResultsOptions {
  enabled?: boolean;
}

type ActionStatus =
  | "idle"
  | "loading"
  | "success"
  | "error";

interface ActionState<T> {
  status: ActionStatus;
  data: T | null;
  error: OptimizationApiError | null;
}

interface ReportState {
  reportId: string | undefined;
  state: OptimizationResultsState;
}

interface ReportActionState<T> {
  reportId: string | undefined;
  state: ActionState<T>;
}

/* ====================================================== */
/* DEFAULT STATES                                         */
/* ====================================================== */

const createIdleState =
  (): OptimizationResultsState => ({
    status: "idle",
    report: null,
    error: null,
  });

const createLoadingState =
  (): OptimizationResultsState => ({
    status: "loading",
    report: null,
    error: null,
  });

const createActionState = <T>(): ActionState<T> => ({
  status: "idle",
  data: null,
  error: null,
});

const createServiceError = (
  code: string,
  message: string,
  retryable = false
) =>
  new OptimizerServiceError({
    code,
    message,
    retryable,
  });

/* ====================================================== */
/* MAIN HOOK                                              */
/* ====================================================== */

export const useOptimizationResults = (
  reportId?: string,
  options: UseOptimizationResultsOptions = {}
) => {
  const { enabled = true } = options;

  /* ==================================================== */
  /* REQUEST CONTROLLERS                                  */
  /* ==================================================== */

  const reportController =
    useRef<AbortController | null>(null);

  const shareController =
    useRef<AbortController | null>(null);

  const leadController =
    useRef<AbortController | null>(null);

  /* ==================================================== */
  /* REPORT STATE                                         */
  /* ==================================================== */

  const activeId = enabled && reportId?.trim() ? reportId : undefined;
  const [reportState, setReportState] =
    useState<ReportState>(() => ({
      reportId: activeId,
      state: activeId ? createLoadingState() : createIdleState(),
    }));

  const [shareAction, setShareAction] =
    useState<ReportActionState<ShareReportResponse>>(
      () => ({
        reportId,
        state: createActionState(),
      })
    );

  const [leadAction, setLeadAction] =
    useState<ReportActionState<LeadCaptureResponse>>(
      () => ({
        reportId,
        state: createActionState(),
      })
    );

  /* ==================================================== */
  /* DERIVED CURRENT STATE                                */
  /* ==================================================== */

  const state = useMemo<OptimizationResultsState>(
    () => {
      if (!enabled || !reportId) {
        return createIdleState();
      }

      if (reportState.reportId !== reportId) {
        return createLoadingState();
      }

      return reportState.state;
    },
    [enabled, reportId, reportState]
  );

  const shareState = useMemo(
    () =>
      enabled && shareAction.reportId === reportId
        ? shareAction.state
        : createActionState<ShareReportResponse>(),
    [enabled, reportId, shareAction]
  );

  const leadState = useMemo(
    () =>
      enabled && leadAction.reportId === reportId
        ? leadAction.state
        : createActionState<LeadCaptureResponse>(),
    [enabled, reportId, leadAction]
  );

  const report: OptimizationReport | null =
    state.status === "success"
      ? state.report
      : null;

  /* ==================================================== */
  /* FETCH OPTIMIZATION REPORT                            */
  /* ==================================================== */

  const requestReport = useCallback(async () => {
    if (!enabled || !reportId?.trim()) {
      return null;
    }

    // Cancel an earlier request before starting another.

    reportController.current?.abort();

    const controller = new AbortController();

    reportController.current = controller;

    const isCurrent = () =>
      !controller.signal.aborted && reportController.current === controller;

    return getOptimizationReport(reportId, controller.signal)
      .then((result) => {
        if (!isCurrent()) return null;
        setReportState({
          reportId,
          state: { status: "success", report: result, error: null },
        });
        return result;
      })
      .catch((error: unknown) => {
        if (!isCurrent()) return null;
        setReportState({
          reportId,
          state: { status: "error", report: null, error: normalizeOptimizerError(error) },
        });
        return null;
      })
      .finally(() => {
        if (isCurrent()) reportController.current = null;
      });
  }, [enabled, reportId]);

  /* ==================================================== */
  /* AUTOMATIC FETCH & CLEANUP                            */
  /* ==================================================== */

  // Reset before rendering a different report, including when disabled.
  if (reportState.reportId !== activeId) {
    setReportState({
      reportId: activeId,
      state: activeId ? createLoadingState() : createIdleState(),
    });
    setShareAction({ reportId: activeId, state: createActionState() });
    setLeadAction({ reportId: activeId, state: createActionState() });
  }

  useEffect(() => {
    if (activeId) void requestReport();

    return () => {
      reportController.current?.abort();
      shareController.current?.abort();
      leadController.current?.abort();

      reportController.current = null;
      shareController.current = null;
      leadController.current = null;
    };
  }, [activeId, requestReport]);

  const fetchReport = useCallback(() => {
    if (activeId) {
      setReportState({ reportId: activeId, state: createLoadingState() });
    }
    return requestReport();
  }, [activeId, requestReport]);

  /* ==================================================== */
  /* RETRY REPORT                                         */
  /* ==================================================== */

  const retry = useCallback(async () => {
    if (
      state.status === "error" &&
      !state.error.retryable
    ) {
      return null;
    }

    return fetchReport();
  }, [state, fetchReport]);

  /* ==================================================== */
  /* GENERATE PUBLIC REPORT                               */
  /* ==================================================== */

  const shareReport = useCallback(
    async (
      payload: ShareReportRequest
    ): Promise<ShareReportResponse> => {
      if (!enabled || !report) {
        throw createServiceError(
          "REPORT_UNAVAILABLE",
          "Load your optimization report before sharing."
        );
      }

      if (payload.reportId !== report.id) {
        throw createServiceError(
          "REPORT_MISMATCH",
          "The selected report does not match."
        );
      }

      // Always consult the backend; a link may have been revoked in another tab.
      if (shareController.current) {
        throw createServiceError(
          "SHARE_IN_PROGRESS",
          "A public report is already being generated.",
          true
        );
      }

      const controller = new AbortController();

      shareController.current = controller;

      setShareAction({
        reportId,
        state: {
          status: "loading",
          data: null,
          error: null,
        },
      });

      try {
        const result = await generatePublicReport(
          payload,
          controller.signal
        );

        if (
          controller.signal.aborted ||
          shareController.current !== controller
        ) {
          throw createServiceError(
            "REQUEST_CANCELLED",
            "Report sharing was cancelled.",
            true
          );
        }

        setShareAction({
          reportId,
          state: {
            status: "success",
            data: result,
            error: null,
          },
        });

        return result;
      } catch (error) {
        const normalized =
          normalizeOptimizerError(error);

        if (
          !controller.signal.aborted &&
          shareController.current === controller
        ) {
          setShareAction({
            reportId,
            state: {
              status: "error",
              data: null,
              error: normalized,
            },
          });
        }

        throw new OptimizerServiceError(normalized);
      } finally {
        if (shareController.current === controller) {
          shareController.current = null;
        }
      }
    },
    [enabled, report, reportId]
  );

  /* ==================================================== */
  /* SUBMIT LEAD CAPTURE                                  */
  /* ==================================================== */

  const submitLead = useCallback(
    async (
      payload: LeadCaptureRequest
    ): Promise<LeadCaptureResponse> => {
      if (!enabled || !report) {
        throw createServiceError(
          "REPORT_UNAVAILABLE",
          "Load your optimization report before submitting."
        );
      }

      if (payload.reportId !== report.id) {
        throw createServiceError(
          "REPORT_MISMATCH",
          "The selected report does not match."
        );
      }

      if (!report.messaging.showLeadCapture) {
        throw createServiceError(
          "EMAIL_UNAVAILABLE",
          "Email delivery is currently unavailable."
        );
      }

      if (leadController.current) {
        throw createServiceError(
          "SUBMISSION_IN_PROGRESS",
          "Your request is already being submitted.",
          true
        );
      }

      const controller = new AbortController();

      leadController.current = controller;

      setLeadAction({
        reportId,
        state: {
          status: "loading",
          data: null,
          error: null,
        },
      });

      try {
        const result = await submitLeadCapture(
          payload,
          controller.signal
        );

        if (
          controller.signal.aborted ||
          leadController.current !== controller
        ) {
          throw createServiceError(
            "REQUEST_CANCELLED",
            "Email submission was cancelled.",
            true
          );
        }

        if (!result.success) {
          throw createServiceError(
            "LEAD_SUBMISSION_FAILED",
            result.message ||
              "Unable to submit your request.",
            true
          );
        }

        setLeadAction({
          reportId,
          state: {
            status: "success",
            data: result,
            error: null,
          },
        });

        return result;
      } catch (error) {
        const normalized =
          normalizeOptimizerError(error);

        if (
          !controller.signal.aborted &&
          leadController.current === controller
        ) {
          setLeadAction({
            reportId,
            state: {
              status: "error",
              data: null,
              error: normalized,
            },
          });
        }

        throw new OptimizerServiceError(normalized);
      } finally {
        if (leadController.current === controller) {
          leadController.current = null;
        }
      }
    },
    [enabled, report, reportId]
  );

  /* ==================================================== */
  /* CLEAR ACTION ERRORS                                  */
  /* ==================================================== */

  const clearSharedReport = useCallback(() => {
    setShareAction({reportId, state: createActionState()});
  }, [reportId]);

  const clearShareError = useCallback(() => {
    setShareAction((previous) => {
      if (
        previous.reportId !== reportId ||
        previous.state.status !== "error"
      ) {
        return previous;
      }

      return {
        reportId,
        state: createActionState(),
      };
    });
  }, [reportId]);

  const clearLeadError = useCallback(() => {
    setLeadAction((previous) => {
      if (
        previous.reportId !== reportId ||
        previous.state.status !== "error"
      ) {
        return previous;
      }

      return {
        reportId,
        state: createActionState(),
      };
    });
  }, [reportId]);

  /* ==================================================== */
  /* DERIVED METRICS                                      */
  /* ==================================================== */

  const summary = report?.summary ?? null;
  const metrics = report?.metrics ?? null;

  const isLoading = state.status === "loading";
  const isSuccess = state.status === "success";
  const isError = state.status === "error";
  const isIdle = state.status === "idle";

  const isSharing = shareState.status === "loading";
  const isSubmittingLead = leadState.status === "loading";

  const canRetry =
    state.status === "error" &&
    state.error.retryable;

  const canShare =
    enabled &&
    Boolean(report) &&
    !isSharing;

  const canSubmitLead =
    enabled &&
    Boolean(report?.messaging.showLeadCapture) &&
    !isSubmittingLead;

  const showLeadCapture = Boolean(
    report?.messaging.showLeadCapture
  );

  /* ==================================================== */
  /* PUBLIC HOOK API                                      */
  /* ==================================================== */

  return {
    // Core report state

    state,
    report,
    reportId,
    summary,
    metrics,
    error: state.error,

    // Status

    isIdle,
    isLoading,
    isSuccess,
    isError,
    hasReport: Boolean(report),

    // Report actions

    fetchReport,
    refresh: fetchReport,
    retry,
    canRetry,

    // Public report sharing

    shareReport,
    shareState,
    sharedReport: shareState.data,
    shareError: shareState.error,
    isSharing,
    canShare,
    clearShareError,
    clearSharedReport,

    // Lead capture

    submitLead,
    leadState,
    leadResponse: leadState.data,
    leadError: leadState.error,
    isSubmittingLead,
    canSubmitLead,
    showLeadCapture,
    clearLeadError,

    // Backend availability

    isEnabled: enabled,
  };
};

export default useOptimizationResults;
