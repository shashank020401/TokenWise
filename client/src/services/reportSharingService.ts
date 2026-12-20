import { z } from "zod";
import api, { normalizeOptimizerError, OptimizerServiceError } from "./optimizerService";
import { shareReportResponseSchema } from "../schemas/resultsSchema";

const shareStatusSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("not-shared") }).strict(),
  z.object({ status: z.literal("revoked") }).strict(),
  z.object({ status: z.literal("active"), report: shareReportResponseSchema }).strict(),
]);
export type ShareStatusResponse = z.infer<typeof shareStatusSchema>;

export async function getShareStatus(reportId: string, signal?: AbortSignal): Promise<ShareStatusResponse> {
  try {
    const { data } = await api.get(`/reports/${encodeURIComponent(reportId)}/share`, { signal });
    const parsed = shareStatusSchema.safeParse(data);
    if (!parsed.success) throw new OptimizerServiceError({ code: "INVALID_RESPONSE", message: "Invalid sharing status response.", retryable: false });
    return parsed.data;
  } catch (error) {
    throw new OptimizerServiceError(normalizeOptimizerError(error));
  }
}

export async function revokeReportLink(reportId: string, signal?: AbortSignal): Promise<void> {
  try {
    const response = await api.post(`/reports/${encodeURIComponent(reportId)}/revoke`, {}, { signal });
    if (response.status !== 204) throw new OptimizerServiceError({ code: "INVALID_RESPONSE", message: "Revocation could not be confirmed.", retryable: true });
  } catch (error) {
    throw new OptimizerServiceError(normalizeOptimizerError(error));
  }
}

