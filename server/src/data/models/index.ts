import { openaiModels } from "./openai.js";
import { anthropicModels } from "./anthropic.js";
import { googleModels } from "./google.js";
import { mistralModels } from "./mistral.js";
import { deepseekModels } from "./deepseek.js";
import { groqModels } from "./groq.js";
import type { ModelDefinition } from "../../types/model.js";

export const MODELS: readonly ModelDefinition[] = [
  ...openaiModels, ...anthropicModels, ...googleModels,
  ...mistralModels, ...deepseekModels, ...groqModels,
];

export { openaiModels, anthropicModels, googleModels, mistralModels, deepseekModels, groqModels };
