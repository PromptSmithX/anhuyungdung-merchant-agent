import { MerchantApiError } from '@/data';
import type { ChatMessageDTO, ChatStreamEvent, ChatTurn } from '@/contracts';
import type {
  MoniAssistantItem,
  MoniChatItem,
  MoniLiveState,
  MoniUserItem,
} from './useMoniChat';

export function createInitialLiveState(): MoniLiveState {
  return { steps: [], checking: false, text: '' };
}

export function reduceLiveEvent(
  prev: MoniLiveState | null,
  event: ChatStreamEvent
): MoniLiveState | null {
  const base = prev ?? createInitialLiveState();
  switch (event.type) {
    case 'turn_started':
      return base;
    case 'step': {
      const idx = base.steps.findIndex((s) => s.stepId === event.step.stepId);
      const steps =
        idx >= 0
          ? base.steps.map((s, i) => (i === idx ? event.step : s))
          : [...base.steps, event.step];
      return { ...base, steps };
    }
    case 'checking':
      return { ...base, checking: true };
    case 'answer_delta':
      return { ...base, checking: false, text: base.text + event.text };
    case 'final':
    case 'error':
      return null;
  }
}

export function generateClientRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000000'.replace(/[0]/g, () =>
    Math.floor(Math.random() * 16).toString(16)
  );
}

export function isNotFoundError(err: unknown): boolean {
  if (err instanceof MerchantApiError) {
    return err.httpStatus === 404 || err.errorCode === 'NOT_FOUND';
  }
  if (err && typeof err === 'object') {
    const maybe = err as { httpStatus?: unknown; errorCode?: unknown };
    return maybe.httpStatus === 404 || maybe.errorCode === 'NOT_FOUND';
  }
  return false;
}

export function extractRetryableError(err: unknown): { message: string; retryable: boolean } {
  if (err instanceof MerchantApiError) {
    return { message: err.message, retryable: err.retryable };
  }
  if (err && typeof err === 'object' && 'retryable' in err) {
    const maybe = err as { retryable?: unknown; message?: unknown };
    if (typeof maybe.retryable === 'boolean') {
      return {
        message:
          typeof maybe.message === 'string'
            ? maybe.message
            : 'Có lỗi xảy ra. Vui lòng thử lại.',
        retryable: maybe.retryable,
      };
    }
  }
  return {
    message: err instanceof Error ? err.message : 'Không thể kết nối tới Moni. Vui lòng thử lại.',
    retryable: true,
  };
}

export function mapHistoryToItems(
  messages: ChatMessageDTO[],
  conversationId: string
): MoniChatItem[] {
  return messages.map((msg) => {
    if (msg.role === 'user') {
      return {
        kind: 'user',
        id: msg.messageId,
        text: msg.text,
        clientRequestId: msg.clientRequestId ?? msg.messageId,
        state: 'sent',
      } satisfies MoniUserItem;
    }

    const turn: ChatTurn = msg.turn ?? {
      status: 'success',
      conversationId,
      userMessageId: null,
      assistantMessageId: msg.messageId,
      answerText: msg.text,
      uiCards: [],
      scenarioSnapshots: [],
      assumptions: [],
      limitations: [],
      followUpQuestion: null,
      suggestedQuestions: [],
      steps: [],
      persisted: true,
      retryable: false,
      errorCode: null,
      requestId: '',
      dataAsOf: '',
      artifactVersion: '',
    };

    return {
      kind: 'assistant',
      id: msg.messageId,
      turn,
      isFresh: false,
    } satisfies MoniAssistantItem;
  });
}
