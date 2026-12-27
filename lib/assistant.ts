import type { Listing } from './api-types';
import { API_URL, ApiError, readBody } from './api-shared';

export interface AssistantAnswer {
  reply: string;
  listings: Listing[];
  suggestions: string[];
}

export type ChatMessage = { id: string; role: 'user'; text: string } | ({ id: string; role: 'assistant'; text: string } & Omit<AssistantAnswer, 'reply'>);

const STORAGE_KEY = 'deshiswap-assistant';
const OPEN_EVENT = 'deshiswap:ask';
/** The API accepts the last 8 messages as context. */
const CONTEXT_SIZE = 8;

/** The AI service and its keys stay on our server. The browser only talks to our own API. */
export const askAssistant = async (message: string, earlier: ChatMessage[]): Promise<AssistantAnswer> => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/chat/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: earlier.slice(-CONTEXT_SIZE).map(({ role, text }) => ({ role, text: text.slice(0, 1500) })),
      }),
      signal: AbortSignal.timeout(35_000),
    });
  } catch {
    throw new ApiError(503, 'I could not reach the server. Check your connection and try again.', 'SERVICE_UNAVAILABLE');
  }
  return (await readBody<{ data: AssistantAnswer }>(response)).data;
};

/** The chat stays while the tab is open, also after a reload. */
export const loadChat = (): ChatMessage[] => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;
    return Array.isArray(saved) ? (saved as ChatMessage[]) : [];
  } catch {
    return [];
  }
};

export const saveChat = (messages: ChatMessage[]): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
  } catch {
    // Private mode or a full storage: the chat still works, it is just not kept.
  }
};

/** Opens the assistant from anywhere on the site, with or without a question. */
export const openAssistant = (question = ''): void => {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: question }));
};

export const onOpenAssistant = (listener: (question: string) => void): (() => void) => {
  const handle = (event: Event) => listener((event as CustomEvent<string>).detail);
  window.addEventListener(OPEN_EVENT, handle);
  return () => window.removeEventListener(OPEN_EVENT, handle);
};

export const STARTER_QUESTIONS = [
  'Used iPhone under 30,000 BDT in Dhaka',
  'Something comfortable to sit on',
  'Amar ekta study table lagbe',
  'How do refunds work?',
];
