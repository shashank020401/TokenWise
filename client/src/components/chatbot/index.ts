/* ====================================================== */
/* TOKI — TOKENWISE AI BUDDY                              */
/* ====================================================== */

/* Main Chatbot */

export { default as Toki } from "./Toki";

/* Chatbot Components */

export { default as TokiAvatar } from "./TokiAvatar";
export { default as TokiTrigger } from "./TokiTrigger";
export { default as TokiWindow } from "./TokiWindow";
export { default as TokiHeader } from "./TokiHeader";
export { default as TokiMessage } from "./TokiMessage";
export { default as TokiTyping } from "./TokiTyping";
export { default as TokiSuggestions } from "./TokiSuggestions";
export { default as TokiInput } from "./TokiInput";

/* Avatar Types */

export type {
  TokiMood,
  TokiAvatarProps,
} from "./TokiAvatar";

/* Chatbot Types */

export type {
  TokiRole,
  TokiMode,
  TokiStatus,
  TokiMessage as TokiMessageType,
  TokiSuggestion,
  TokiChatRequest,
  TokiChatResponse,
  TokiChatState,
} from "../../types/toki";