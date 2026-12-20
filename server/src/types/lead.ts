export const SPEND_BANDS = [
  "under-50",
  "50-250",
  "250-1000",
  "1000-5000",
  "5000-plus",
] as const;

export type SpendBand =
  (typeof SPEND_BANDS)[number];

export type EmailDeliveryStatus =
  | "queued"
  | "sent"
  | "failed";

export interface LeadCaptureRequest {
  reportId: string;
  email: string;
  company?: string;
  role?: string;
  monthlySpendBand?: SpendBand;
  pricingUpdatesConsent: boolean;
}

export interface LeadCaptureResponse {
  success: boolean;
  message: string;
  emailStatus: EmailDeliveryStatus;
}

export interface CreateLeadInput
  extends LeadCaptureRequest {
  sessionId: string;
}

export interface PricingSubscriptionRequest {
  email: string;
  consent: true;
}

export interface PricingSubscriptionResponse {
  success: boolean;
  message: string;
}

export interface UnsubscribeRequest {
  token: string;
}
export interface PricingConfirmationResponse extends PricingSubscriptionResponse {
  unsubscribeToken: string;
}

