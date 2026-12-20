import {
  INTAKE_MODEL, INTAKE_TIMEOUT_MS, REQUEST_MAX_OUTPUT_TOKENS, MAX_RESPONSE_CHARS,
} from "../../config/intakeConfig.js";
import { INTAKE_RESPONSE_SCHEMA, isRecord } from "../../schemas/intakeSchema.js";
import { buildIntakeSystemPrompt, buildIntakeUserMessage } from "../../prompts/workloadIntakePrompt.js";
import type { GeminiUsage } from "../../types/intake.js";

export class GeminiIntakeError extends Error {
  readonly code: "AI_TIMEOUT" | "AI_UNAVAILABLE" | "AI_RESPONSE_INVALID";
  constructor(code: "AI_TIMEOUT" | "AI_UNAVAILABLE" | "AI_RESPONSE_INVALID") {
    super(code);
    this.code = code;
    this.name = "GeminiIntakeError";
  }
}

export interface GeminiExtraction {
  readonly text: string;
  readonly usage: GeminiUsage | null;
}

export type GeminiExtractor = (description: string) => Promise<GeminiExtraction>;

const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${INTAKE_MODEL}:generateContent`;

export function createGeminiExtractor(
  apiKey: string,
  fetcher: typeof fetch = fetch,
  timeoutMs = INTAKE_TIMEOUT_MS,
): GeminiExtractor {
  if (!apiKey.trim()) throw new Error("Gemini API key missing.");
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > INTAKE_TIMEOUT_MS) {
    throw new RangeError("Invalid Gemini deadline.");
  }

  return async (description) => {
    // No retries, tools, URL context, grounding, batch, premium tier or cached content.
    // The deadline remains active through response-body consumption.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetcher(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        redirect: "error",
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildIntakeSystemPrompt() }] },
          contents: [{ role: "user", parts: [{ text: buildIntakeUserMessage(description) }] }],
          generationConfig: {
            candidateCount: 1,
            maxOutputTokens: REQUEST_MAX_OUTPUT_TOKENS,
            responseMimeType: "application/json",
            responseSchema: INTAKE_RESPONSE_SCHEMA,
            thinkingConfig: { thinkingLevel: "MINIMAL", includeThoughts: false },
          },
        }),
      });
      if (!response.ok) throw new GeminiIntakeError("AI_UNAVAILABLE");
      const bodyText = await response.text();
      if (bodyText.length > MAX_RESPONSE_CHARS) throw new GeminiIntakeError("AI_RESPONSE_INVALID");
      let data: unknown;
      try { data = JSON.parse(bodyText); } catch { throw new GeminiIntakeError("AI_RESPONSE_INVALID"); }
      if (!isRecord(data) || !Array.isArray(data.candidates) || data.candidates.length !== 1) {
        throw new GeminiIntakeError("AI_RESPONSE_INVALID");
      }
      const candidate: unknown = data.candidates[0];
      if (!isRecord(candidate) || candidate.finishReason !== "STOP" ||
          !isRecord(candidate.content) || !Array.isArray(candidate.content.parts)) {
        throw new GeminiIntakeError("AI_RESPONSE_INVALID");
      }
      // Ignore hidden thought parts. Reject non-text actions instead of executing them.
      const parts: string[] = [];
      for (const part of candidate.content.parts as unknown[]) {
        if (!isRecord(part)) throw new GeminiIntakeError("AI_RESPONSE_INVALID");
        if (part.thought === true) continue;
        if (typeof part.text !== "string" || "functionCall" in part ||
            "executableCode" in part || "fileData" in part) {
          throw new GeminiIntakeError("AI_RESPONSE_INVALID");
        }
        parts.push(part.text);
      }
      const text = parts.join("");
      if (!text.trim()) throw new GeminiIntakeError("AI_RESPONSE_INVALID");

      let usage: GeminiUsage | null = null;
      const u = data.usageMetadata;
      if (isRecord(u) &&
          typeof u.promptTokenCount === "number" && typeof u.totalTokenCount === "number") {
        const additional = [u.candidatesTokenCount, u.thoughtsTokenCount, u.toolUsePromptTokenCount];
        // Optional zero counts may be omitted from protobuf JSON. Require consistency
        // for present values; if accounting is ambiguous, retain the full reservation.
        const valid = additional.every((n) => n === undefined ||
          (typeof n === "number" && Number.isSafeInteger(n) && n >= 0));
        const accounted = additional.reduce<number>((sum, n) => sum + (typeof n === "number" ? n : 0), u.promptTokenCount);
        if (valid && accounted === u.totalTokenCount && (u.toolUsePromptTokenCount ?? 0) === 0 &&
            (u.serviceTier === undefined || u.serviceTier === "standard" || u.serviceTier === "STANDARD" ||
              u.serviceTier === "unspecified" || u.serviceTier === "SERVICE_TIER_UNSPECIFIED")) {
          usage = { promptTokenCount: u.promptTokenCount, totalTokenCount: u.totalTokenCount };
        }
      }
      return { text, usage };
    } catch (err) {
      if (controller.signal.aborted) throw new GeminiIntakeError("AI_TIMEOUT");
      if (err instanceof GeminiIntakeError) throw err;
      // Do not propagate raw provider payloads, URLs or exception details to users.
      throw new GeminiIntakeError("AI_UNAVAILABLE");
    } finally {
      clearTimeout(timer);
    }
  };
}
