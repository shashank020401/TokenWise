import axios from "axios";
import { aiIntakeBatchResponseSchema, type AIIntakeBatchResult } from "../schemas/aiIntakeBatchSchema";

import {
  aiInputSchema,
  aiIntakeResponseSchema,
} from "../schemas/workloadSchema";

import type {
  AIIntakeResult,
} from "../types/workload";


import {
  optimizationRequestSchema,
} from "../schemas/workloadSchema";

import {
  analyzeResponseSchema,
  optimizationReportSchema,
  publicOptimizationReportSchema,
  shareReportRequestSchema,
  shareReportResponseSchema,
  leadCaptureRequestSchema,
  leadCaptureResponseSchema,
  optimizationApiErrorSchema,
} from "../schemas/resultsSchema";

import type {
  OptimizationRequest,
} from "../types/workload";

import type {
  AnalyzeResponse,
  OptimizationReport,
  PublicOptimizationReport,
  ShareReportRequest,
  ShareReportResponse,
  LeadCaptureRequest,
  LeadCaptureResponse,
  OptimizationApiError,
} from "../types/results";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 30_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/* ====================================================== */
/* API ERROR HANDLING                                     */
/* ====================================================== */

export class OptimizerServiceError extends Error {
  readonly details: OptimizationApiError;

  constructor(details: OptimizationApiError) {
    super(details.message);

    this.name = "OptimizerServiceError";
    this.details = details;
  }
}

export const normalizeOptimizerError = (
  error: unknown
): OptimizationApiError => {
  if (error instanceof OptimizerServiceError) {
    return error.details;
  }

  if (axios.isCancel(error)) {
    return {
      code: "REQUEST_CANCELLED",
      message: "The request was cancelled.",
      retryable: true,
    };
  }

  if (axios.isAxiosError(error)) {
    const parsed = optimizationApiErrorSchema.safeParse(
      error.response?.data
    );

    if (parsed.success) {
      return parsed.data;
    }

    const status = error.response?.status;

    if (
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT"
    ) {
      return {
        code: "REQUEST_TIMEOUT",
        message: "The request timed out. Please try again.",
        retryable: true,
      };
    }

    if (status === 400 || status === 422) {
      return {
        code: "INVALID_REQUEST",
        message: "Please review the submitted information.",
        retryable: false,
      };
    }

    if (status === 401 || status === 403) {
      return {
        code: "ACCESS_DENIED",
        message: "You do not have access to this report.",
        retryable: false,
      };
    }

    if (status === 404) {
      return {
        code: "REPORT_NOT_FOUND",
        message: "This report could not be found.",
        retryable: false,
      };
    }

    if (status === 429) {
      return {
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Please try again later.",
        retryable: true,
      };
    }

    if (!error.response) {
      return {
        code: "NETWORK_ERROR",
        message:
          "Unable to connect to the TokenWise service.",
        retryable: true,
      };
    }

    return {
      code: "SERVER_ERROR",
      message:
        "The service could not complete your request.",
      retryable: status !== undefined && status >= 500,
    };
  }

  return {
    code: "UNEXPECTED_ERROR",
    message: "Something went wrong. Please try again.",
    retryable: true,
  };
};

const invalidResponse = () =>
  new OptimizerServiceError({
    code: "INVALID_RESPONSE",
    message: "The server returned an invalid response.",
    retryable: false,
  });

const invalidRequest = (message: string) =>
  new OptimizerServiceError({
    code: "INVALID_REQUEST",
    message,
    retryable: false,
  });

/* ====================================================== */
/* GENERATE OPTIMIZATION REPORT                           */
/* ====================================================== */

export const analyzeWorkloads = async (
  payload: OptimizationRequest,
  signal?: AbortSignal
): Promise<AnalyzeResponse> => {
  const request =
    optimizationRequestSchema.safeParse(payload);

  if (!request.success) {
    throw invalidRequest(
      "Please review your workload configuration."
    );
  }

  try {
    const { data } = await api.post(
      "/optimizer/analyze",
      request.data,
      { signal }
    );

    const response =
      analyzeResponseSchema.safeParse(data);

    if (!response.success) {
      throw invalidResponse();
    }

    return response.data;
  } catch (error) {
    throw new OptimizerServiceError(
      normalizeOptimizerError(error)
    );
  }
};

/* ====================================================== */
/* FETCH PRIVATE REPORT                                   */
/* ====================================================== */

export const getOptimizationReport = async (
  reportId: string,
  signal?: AbortSignal
): Promise<OptimizationReport> => {
  if (!reportId.trim()) {
    throw invalidRequest("A report identifier is required.");
  }

  try {
    const { data } = await api.get(
      `/reports/${encodeURIComponent(reportId)}`,
      { signal }
    );

    const response =
      optimizationReportSchema.safeParse(data);

    if (
      !response.success ||
      response.data.id !== reportId
    ) {
      throw invalidResponse();
    }

    return response.data;
  } catch (error) {
    throw new OptimizerServiceError(
      normalizeOptimizerError(error)
    );
  }
};

/* ====================================================== */
/* GENERATE PUBLIC REPORT                                 */
/* ====================================================== */

export const generatePublicReport = async (
  payload: ShareReportRequest,
  signal?: AbortSignal
): Promise<ShareReportResponse> => {
  const request =
    shareReportRequestSchema.safeParse(payload);

  if (!request.success) {
    throw invalidRequest("Invalid sharing request.");
  }

  try {
    const { data } = await api.post(
      "/reports/share",
      request.data,
      { signal }
    );

    const response =
      shareReportResponseSchema.safeParse(data);

    if (!response.success) {
      throw invalidResponse();
    }

    return response.data;
  } catch (error) {
    throw new OptimizerServiceError(
      normalizeOptimizerError(error)
    );
  }
};

/* ====================================================== */
/* FETCH PUBLIC REPORT                                    */
/* ====================================================== */

export const getPublicReport = async (
  publicId: string,
  signal?: AbortSignal
): Promise<PublicOptimizationReport> => {
  if (!publicId.trim()) {
    throw invalidRequest("A public report ID is required.");
  }

  try {
    const { data } = await api.get(
      `/reports/public/${encodeURIComponent(publicId)}`,
      { signal }
    );

    const response =
      publicOptimizationReportSchema.safeParse(data);

    if (
      !response.success ||
      response.data.publicId !== publicId
    ) {
      throw invalidResponse();
    }

    return response.data;
  } catch (error) {
    throw new OptimizerServiceError(
      normalizeOptimizerError(error)
    );
  }
};

/* ====================================================== */
/* LEAD CAPTURE                                           */
/* ====================================================== */

export const submitLeadCapture = async (
  payload: LeadCaptureRequest,
  signal?: AbortSignal
): Promise<LeadCaptureResponse> => {
  const request =
    leadCaptureRequestSchema.safeParse(payload);

  if (!request.success) {
    throw invalidRequest(
      "Please review your email and contact information."
    );
  }

  try {
    const { data } = await api.post(
      "/leads",
      request.data,
      { signal }
    );

    const response =
      leadCaptureResponseSchema.safeParse(data);

    if (!response.success) {
      throw invalidResponse();
    }

    return response.data;
  } catch (error) {
    throw new OptimizerServiceError(
      normalizeOptimizerError(error)
    );
  }
};

export const extractWorkload = async (
  description: string,
  signal?: AbortSignal
): Promise<AIIntakeResult> => {
  const validation = aiInputSchema.safeParse({
    description,
  });

  if (!validation.success) {
    throw new Error(
      validation.error.issues[0]?.message ||
        "Invalid workload description."
    );
  }

  try {
    const response = await api.post(
      "/optimizer/intake",
      validation.data,
      { signal }
    );

    const result = aiIntakeResponseSchema.safeParse(
      response.data
    );

    if (!result.success) {
      throw new Error(
        "The AI returned an invalid workload configuration. Please try again or configure manually."
      );
    }

    return result.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 429) {
        throw new Error(
          "AI extraction limit reached. Please try again later or configure manually."
        );
      }

      if (error.response?.status === 503) {
        throw new Error(
          "AI extraction is temporarily unavailable. Manual configuration is still available."
        );
      }

      if (error.code === "ECONNABORTED") {
        throw new Error(
          "The request timed out. Please try again."
        );
      }

      throw new Error(
        "Unable to connect to the AI extraction service. Please try again or configure manually."
      );
    }

    throw error;
  }
};

// B15-C — multiple workload extraction, retaining the legacy single-draft API.
export const extractWorkloadBatch = async (
  description: string,
  signal?: AbortSignal
): Promise<AIIntakeBatchResult> => {
  const request = aiInputSchema.safeParse({ description });
  if (!request.success) {
    throw invalidRequest(request.error.issues[0]?.message ?? "Invalid workload description.");
  }
  try {
    const { data } = await api.post("/optimizer/intake/batch", request.data, { signal });
    const result = aiIntakeBatchResponseSchema.safeParse(data);
    if (!result.success) throw invalidResponse();
    return result.data;
  } catch (error) {
    throw new OptimizerServiceError(normalizeOptimizerError(error));
  }
};

export default api;
