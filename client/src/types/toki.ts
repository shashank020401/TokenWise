/**
 * Toki — TokenWise AI Buddy
 * Shared frontend chat contracts.
 */

export type TokiRole = "user" | "assistant";

export type TokiMode = "demo" | "live";

export type TokiStatus = "idle" | "sending" | "error";

export interface TokiMessage {
  id: string;
  role: TokiRole;
  content: string;
  createdAt: string;
}

export interface TokiSuggestion {
  id: string;
  label: string;
  prompt: string;
}

export interface TokiConversationEntry {
  role: TokiRole;
  content: string;
}

export interface TokiChatRequest {
  messages: TokiConversationEntry[];
}

export interface TokiChatResponse {
  reply: string;
}

export interface TokiChatState {
  messages: TokiMessage[];
  status: TokiStatus;
  error: string | null;
}