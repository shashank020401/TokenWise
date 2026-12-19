import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

import type {
  TokiMessage,
  TokiChatState,
  TokiChatRequest,
  TokiRole,
} from "../types/toki";

import {
  TOKI_WELCOME_MESSAGE,
  TOKI_INPUT_LIMIT,
} from "../data/tokiSuggestions";

import {
  sendTokiMessage,
  TOKI_SERVICE_CONFIG,
} from "../services/tokiService";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const MAX_HISTORY_MESSAGES =
  TOKI_SERVICE_CONFIG.maxHistoryMessages;

/* ====================================================== */
/* MESSAGE UTILITIES                                      */
/* ====================================================== */

const createMessageId = (): string => {
  return globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const createMessage = (
  role: TokiRole,
  content: string
): TokiMessage => ({
  id: createMessageId(),
  role,
  content,
  createdAt: new Date().toISOString(),
});

const createInitialState = (): TokiChatState => ({
  messages: [
    createMessage(
      "assistant",
      TOKI_WELCOME_MESSAGE
    ),
  ],
  status: "idle",
  error: null,
});

/* ====================================================== */
/* ERROR UTILITIES                                        */
/* ====================================================== */

const isAbortError = (error: unknown): boolean => {
  return (
    error instanceof Error &&
    error.name === "AbortError"
  );
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to prepare a response. Please try again.";
};

/* ====================================================== */
/* REQUEST BUILDER                                        */
/* ====================================================== */

const buildChatRequest = (
  messages: TokiMessage[]
): TokiChatRequest => ({
  messages: messages
    .slice(-MAX_HISTORY_MESSAGES)
    .map(({ role, content }) => ({
      role,
      content,
    })),
});

/* ====================================================== */
/* MAIN TOKI HOOK                                         */
/* ====================================================== */

const useToki = () => {
  const [state, setState] =
    useState<TokiChatState>(createInitialState);

  const stateRef = useRef(state);

  const mountedRef = useRef(true);

  const controllerRef =
    useRef<AbortController | null>(null);

  const requestIdRef = useRef(0);

  const pendingRef = useRef(false);

  const failedRequestRef =
    useRef<TokiMessage[] | null>(null);

  /* ==================================================== */
  /* STATE SYNCHRONIZATION                                */
  /* ==================================================== */

  const updateState = useCallback(
    (nextState: TokiChatState) => {
      stateRef.current = nextState;

      if (mountedRef.current) {
        setState(nextState);
      }
    },
    []
  );

  /* ==================================================== */
  /* REQUEST CLEANUP                                      */
  /* ==================================================== */

  const abortActiveRequest = useCallback(() => {
    requestIdRef.current += 1;

    controllerRef.current?.abort();

    controllerRef.current = null;

    pendingRef.current = false;
  }, []);

  /* ==================================================== */
  /* LIFECYCLE                                            */
  /* ==================================================== */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      abortActiveRequest();
    };
  }, [abortActiveRequest]);

  /* ==================================================== */
  /* EXECUTE CHAT REQUEST                                 */
  /* ==================================================== */

  const executeRequest = useCallback(
    async (
      conversation: TokiMessage[]
    ): Promise<boolean> => {
      if (
        pendingRef.current ||
        !mountedRef.current
      ) {
        return false;
      }

      pendingRef.current = true;

      failedRequestRef.current = null;

      const requestId =
        ++requestIdRef.current;

      const controller =
        new AbortController();

      controllerRef.current = controller;

      updateState({
        messages: conversation,
        status: "sending",
        error: null,
      });

      try {
        const request =
          buildChatRequest(conversation);

        const response =
          await sendTokiMessage(
            request,
            controller.signal
          );

        /* Ignore outdated responses */

        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return false;
        }

        const reply = response.reply?.trim();

        if (!reply) {
          throw new Error(
            "Toki returned an empty response."
          );
        }

        const assistantMessage =
          createMessage(
            "assistant",
            reply
          );

        updateState({
          messages: [
            ...conversation,
            assistantMessage,
          ],
          status: "idle",
          error: null,
        });

        return true;
      } catch (error) {
        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          return false;
        }

        if (isAbortError(error)) {
          updateState({
            messages: conversation,
            status: "idle",
            error: null,
          });

          return false;
        }

        failedRequestRef.current =
          conversation;

        updateState({
          messages: conversation,
          status: "error",
          error: getErrorMessage(error),
        });

        return false;
      } finally {
        if (
          requestId === requestIdRef.current
        ) {
          pendingRef.current = false;

          controllerRef.current = null;
        }
      }
    },
    [updateState]
  );

  /* ==================================================== */
  /* SEND MESSAGE                                         */
  /* ==================================================== */

  const sendMessage = useCallback(
    async (
      content: string
    ): Promise<boolean> => {
      if (
        pendingRef.current ||
        !mountedRef.current
      ) {
        return false;
      }

      const trimmedContent = content.trim();

      if (!trimmedContent) {
        return false;
      }

      const currentState = stateRef.current;

      if (
        trimmedContent.length >
        TOKI_INPUT_LIMIT
      ) {
        updateState({
          ...currentState,
          status: "error",
          error:
            `Messages cannot exceed ${TOKI_INPUT_LIMIT} characters.`,
        });

        return false;
      }

      const userMessage =
        createMessage(
          "user",
          trimmedContent
        );

      const conversation = [
        ...currentState.messages,
        userMessage,
      ];

      return executeRequest(conversation);
    },
    [executeRequest, updateState]
  );

  /* ==================================================== */
  /* RETRY FAILED REQUEST                                 */
  /* ==================================================== */

  const retryMessage = useCallback(
    async (): Promise<boolean> => {
      if (
        pendingRef.current ||
        !failedRequestRef.current
      ) {
        return false;
      }

      const conversation =
        failedRequestRef.current;

      return executeRequest(conversation);
    },
    [executeRequest]
  );

  /* ==================================================== */
  /* CANCEL ACTIVE REQUEST                                */
  /* ==================================================== */

  const cancelRequest = useCallback(() => {
    if (!pendingRef.current) return;

    const currentState = stateRef.current;

    abortActiveRequest();

    failedRequestRef.current =
      currentState.messages;

    updateState({
      ...currentState,
      status: "error",
      error: "Response cancelled. You can try again.",
    });
  }, [abortActiveRequest, updateState]);

  /* ==================================================== */
  /* RESET CONVERSATION                                   */
  /* ==================================================== */

  const resetConversation = useCallback(() => {
    abortActiveRequest();

    failedRequestRef.current = null;

    updateState(createInitialState());
  }, [abortActiveRequest, updateState]);

  /* ==================================================== */
  /* CLEAR ERROR                                          */
  /* ==================================================== */

  const clearError = useCallback(() => {
    const currentState = stateRef.current;

    if (currentState.status !== "error") {
      return;
    }

    failedRequestRef.current = null;

    updateState({
      ...currentState,
      status: "idle",
      error: null,
    });
  }, [updateState]);

  /* ==================================================== */
  /* DERIVED STATE                                        */
  /* ==================================================== */

  const isSending =
    state.status === "sending";

  const hasError =
    state.status === "error";

  const isIdle =
    state.status === "idle";

  const userMessageCount =
    state.messages.filter(
      (message) => message.role === "user"
    ).length;

  const assistantMessageCount =
    state.messages.filter(
      (message) => message.role === "assistant"
    ).length;

  const hasConversation =
    userMessageCount > 0;

  const canSend = !isSending;

  const canRetry =
    hasError &&
    state.messages.at(-1)?.role === "user";

  /* ==================================================== */
  /* PUBLIC HOOK API                                      */
  /* ==================================================== */

  return {
    /* Configuration */

    mode: TOKI_SERVICE_CONFIG.mode,

    /* State */

    state,

    messages: state.messages,

    status: state.status,

    error: state.error,

    /* Derived state */

    isSending,

    isIdle,

    hasError,

    hasConversation,

    canSend,

    canRetry,

    messageCount: state.messages.length,

    userMessageCount,

    assistantMessageCount,

    /* Actions */

    sendMessage,

    retryMessage,

    cancelRequest,

    resetConversation,

    clearError,
  };
};

export default useToki;