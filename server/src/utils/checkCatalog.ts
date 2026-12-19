import { PROVIDERS } from "../constants/providers.js";
import { getMissingModelTiers, getModelById, getModelsByProvider, getPricingForRequest, MODEL_CATALOG, CATALOG_WARNINGS, CATALOG_VERSION } from "../data/modelCatalog.js";
import { validateCatalog } from "./validateCatalog.js";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

assert(MODEL_CATALOG.length === 18, "Expected this snapshot to contain 18 models");
assert(validateCatalog(MODEL_CATALOG).errors.length === 0, "Invalid model data");

for (const provider of PROVIDERS) {
  const models = getModelsByProvider(provider);
  console.log(provider + ": " + models.length + " model(s)");
  assert(models.length >= 2, provider + ": expected at least two models");
}
assert(getMissingModelTiers("deepseek").join() === "mid", "DeepSeek gap must be explicit");
assert(getMissingModelTiers("groq").join() === "mid", "Groq gap must be explicit");

const astra = getModelById("gpt-6.3-astra");
assert(astra, "Astra missing");
assert(getPricingForRequest(astra, 272_000).pricing.inputPerMillion === 8, "Astra short");
assert(getPricingForRequest(astra, 272_001).pricing.inputPerMillion === 16, "Astra long");
assert(getPricingForRequest(astra, 272_001).pricing.outputPerMillion === 60, "Astra long output");

const haiku = getModelById("claude-haiku-5-5");
assert(haiku, "Haiku missing");
assert(getPricingForRequest(haiku, 100_000).pricing.inputPerMillion === 0.1, "Haiku short");
assert(getPricingForRequest(haiku, 100_001).pricing.inputPerMillion === 0.5, "Haiku long");
assert(getPricingForRequest(haiku, 100_001).cacheWriteRates[0]?.perMillion === 0.625, "Haiku long writes");

const groq = getModelById("openai/gpt-oss-120b");
assert(groq, "Groq model missing");
assert(groq.pricing.batchInputPerMillion === 0.165, "Groq batch price");
assert(getModelById("nonexistent") === undefined, "Unknown id should be undefined");
assert(validateCatalog([...MODEL_CATALOG, astra]).errors.some((err) => err.includes("duplicate")), "Duplicates must be rejected");

const invalidPrice = { ...astra, pricing: { ...astra.pricing, inputPerMillion: -1 } };
assert(validateCatalog([invalidPrice, ...MODEL_CATALOG.slice(1)]).errors.some((err) => err.includes("invalid inputPerMillion")), "Negative prices must be rejected");

let rejected = false;
try { getPricingForRequest(astra, -1); } catch { rejected = true; }
assert(rejected, "Negative token counts must be rejected");

for (const warning of CATALOG_WARNINGS) console.warn("Coverage warning: " + warning);
console.log("PASS: catalog " + CATALOG_VERSION + " — " + MODEL_CATALOG.length + " verified pricing records.");
