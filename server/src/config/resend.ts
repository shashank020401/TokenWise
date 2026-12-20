import { Resend } from "resend";

import { env } from "./env.js";
import { AppError } from "../utils/AppError.js";

let client: Resend | undefined;

export function isEmailConfigured(): boolean {
  return Boolean(
    env.RESEND_API_KEY && env.EMAIL_FROM
  );
}

export function getResendClient(): Resend {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    throw AppError.serviceUnavailable(
      "Email service is not configured."
    );
  }

  client ??= new Resend(env.RESEND_API_KEY);

  return client;
}