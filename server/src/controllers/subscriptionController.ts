import type { RequestHandler } from "express";
import { pricingSubscriptionSchema, unsubscribeSchema } from "../schemas/leadSchema.js";
import { requestPricingSubscription, activatePricingSubscription, cancelPricingSubscription } from "../services/subscriptionService.js";

export const subscribe: RequestHandler = async (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const { email } = pricingSubscriptionSchema.parse(req.body);
    res.status(202).json(await requestPricingSubscription(email));
  } catch (error) { next(error); }
};

export const confirm: RequestHandler = async (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const { token } = unsubscribeSchema.parse(req.body);
    res.status(200).json(await activatePricingSubscription(token));
  } catch (error) { next(error); }
};

export const unsubscribe: RequestHandler = async (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const { token } = unsubscribeSchema.parse(req.body);
    res.status(200).json(await cancelPricingSubscription(token));
  } catch (error) { next(error); }
};
