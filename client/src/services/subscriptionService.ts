import { z } from "zod";
import api, { normalizeOptimizerError } from "./optimizerService";

const emailRequest = z.object({
  email: z.string().trim().max(254).email("Enter a valid email address."),
  consent: z.literal(true),
}).strict();
export const subscriptionTokenSchema = z.string().regex(/^[a-f0-9]{64}$/);
const responseSchema = z.object({ success: z.literal(true), message: z.string().min(1) }).strict();
const confirmResponseSchema = responseSchema.extend({
  unsubscribeToken: subscriptionTokenSchema,
}).strict();

export type SubscriptionResponse = z.infer<typeof responseSchema>;
export type ConfirmationResponse = z.infer<typeof confirmResponseSchema>;

async function post<T>(path: string, body: unknown, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
  try {
    const { data } = await api.post(path, body, { signal });
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new Error("The server returned an invalid subscription response.");
    return parsed.data;
  } catch (error) {
    // Never expose Axios request configuration (which may contain a private token).
    if (error instanceof Error && error.message === "The server returned an invalid subscription response.") {
      throw error;
    }
    throw new Error(normalizeOptimizerError(error).message);
  }
}

export async function requestPricingSubscription(email: string, consent: boolean, signal?: AbortSignal): Promise<SubscriptionResponse> {
  const request = emailRequest.safeParse({ email, consent });
  if (!request.success) throw new Error("Enter a valid email address and agree to pricing updates.");
  return post("/subscriptions", request.data, responseSchema, signal);
}

export async function confirmPricingSubscription(token: string, signal?: AbortSignal): Promise<ConfirmationResponse> {
  return post("/subscriptions/confirm", { token: subscriptionTokenSchema.parse(token) }, confirmResponseSchema, signal);
}

export async function unsubscribePricingUpdates(token: string, signal?: AbortSignal): Promise<SubscriptionResponse> {
  return post("/subscriptions/unsubscribe", { token: subscriptionTokenSchema.parse(token) }, responseSchema, signal);
}
