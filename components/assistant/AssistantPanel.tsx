'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { RotateCcw, SendHorizontal, SquarePen, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-shared';
import { askAssistant, loadChat, saveChat, STARTER_QUESTIONS, type ChatMessage } from '@/lib/assistant';
import { cn } from '@/lib/utils';
import { AssistantListing } from './AssistantListing';

const MAX_LENGTH = 500;

interface AssistantPanelProps {
  isOpen: boolean;
  /** A question sent from another part of the page. The number makes the same question count twice. */
  request: { id: number; question: string };
  onClose: () => void;
}

function Suggestions({ questions, onPick }: { questions: string[]; onPick: (question: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {questions.map((question) => (
        <button
          key={question}
          type="button"
          onClick={() => onPick(question)}
          className="rounded-lg border border-primary/30 bg-surface px-3 py-1.5 text-left text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-soft"
        >
          {question}
        </button>
      ))}
    </div>
  );
}

export function AssistantPanel({ isOpen, request, onClose }: AssistantPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(loadChat);
  const [draft, setDraft] = useState('');
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState('');
  const panel = useRef<HTMLElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const latest = useRef({ messages, isWaiting: false, requestId: 0, chat: 0 });

  const update = useCallback((next: ChatMessage[]) => {
    latest.current.messages = next;
    setMessages(next);
    saveChat(next);
  }, []);

  /** Asks about the last message in the list, which is always from the user. */
  const requestAnswer = useCallback(async () => {
    const { messages: current, chat } = latest.current;
    const question = current.at(-1);
    if (!question || latest.current.isWaiting) return;

    // The clicked suggestion or button goes away, so keep the keyboard focus inside the chat.
    if (document.activeElement !== input.current) panel.current?.focus({ preventScroll: true });
    latest.current.isWaiting = true;
    setIsWaiting(true);
    setError('');
    try {
      const { reply, ...rest } = await askAssistant(question.text, current.slice(0, -1));
      // Ignore the answer when the user started a new chat in the meantime.
      if (latest.current.chat === chat) update([...current, { id: crypto.randomUUID(), role: 'assistant', text: reply, ...rest }]);
    } catch (problem) {
      if (latest.current.chat === chat) {
        setError(problem instanceof ApiError ? problem.message : 'Something went wrong. Please try again.');
      }
    } finally {
      if (latest.current.chat === chat) {
        latest.current.isWaiting = false;
        setIsWaiting(false);
      }
    }
  }, [update]);

  const ask = useCallback(
    (text: string) => {
      const question = text.trim().slice(0, MAX_LENGTH);
      if (!question || latest.current.isWaiting) return;
      // A question that got no answer is replaced, so the AI never sees two in a row.
      const answered = latest.current.messages.at(-1)?.role === 'user' ? latest.current.messages.slice(0, -1) : latest.current.messages;
      update([...answered, { id: crypto.randomUUID(), role: 'user', text: question }]);
      void requestAnswer();
    },
    [requestAnswer, update]
  );

  const startNewChat = () => {
    latest.current.chat += 1;
    latest.current.isWaiting = false;
    setIsWaiting(false);
    setError('');
    update([]);
    input.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    input.current?.focus();
    if (latest.current.requestId === request.id) return;
    latest.current.requestId = request.id;
    // Started after this render, because it changes the state of the panel.
    const timer = setTimeout(() => ask(request.question));
    return () => clearTimeout(timer);
  }, [isOpen, request, ask]);

  useEffect(() => {
    if (isOpen) end.current?.scrollIntoView({ block: 'end' });
  }, [isOpen, messages, isWaiting, error]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isWaiting) return;
    ask(draft);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // While a Bangla keyboard is still composing a letter, Enter belongs to the keyboard.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) handleSubmit(event);
  };

  const closeOnPhone = () => {
    if (window.matchMedia('(max-width: 639px)').matches) onClose();
  };

  const last = messages.at(-1);
  const isUnanswered = last?.role === 'user' && !isWaiting;

  return (
    <section
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-label="DeshiSwap Assistant"
      hidden={!isOpen}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className={cn(
        'fixed inset-0 z-40 flex-col outline-none overflow-hidden bg-background sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[min(42rem,calc(100dvh-6.5rem))] sm:w-[25.5rem] sm:rounded-card sm:border sm:shadow-2xl',
        isOpen && 'flex'
      )}
    >
      <header className="flex items-center gap-1 bg-primary-dark py-3 pr-2 pl-4 text-white">
        <div className="mr-auto">
          <h2 className="text-lg leading-tight font-bold">DeshiSwap Assistant</h2>
          <p className="text-[0.8125rem] text-white/75">Finds real listings for you</p>
        </div>
        {messages.length > 0 ? (
          <button type="button" onClick={startNewChat} aria-label="Start a new chat" title="New chat" className="grid size-10 place-items-center rounded-lg hover:bg-white/10">
            <SquarePen aria-hidden className="size-5" />
          </button>
        ) : null}
        <button type="button" onClick={onClose} aria-label="Close the assistant" className="grid size-10 place-items-center rounded-lg hover:bg-white/10">
          <X aria-hidden className="size-5" />
        </button>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="max-w-[88%] rounded-lg rounded-tl-none bg-surface p-3">
              Tell me what you need, your budget and your area. You can write in English, বাংলা or Banglish.
            </p>
            <Suggestions questions={STARTER_QUESTIONS} onPick={ask} />
          </div>
        ) : null}

        <div role="log" aria-live="polite" className="space-y-4">
          {messages.map((message) =>
            message.role === 'user' ? (
              <p key={message.id} className="ml-auto w-fit max-w-[85%] rounded-lg rounded-tr-none bg-primary p-3 break-words whitespace-pre-wrap text-white">
                <span className="sr-only">You: </span>
                {message.text}
              </p>
            ) : (
              <div key={message.id} className="max-w-[92%] space-y-2.5">
                <p className="w-fit rounded-lg rounded-tl-none bg-surface p-3 break-words whitespace-pre-wrap">
                  <span className="sr-only">Assistant: </span>
                  {message.text}
                </p>
                {message.listings.map((listing) => (
                  <AssistantListing key={listing._id} listing={listing} onOpen={closeOnPhone} />
                ))}
              </div>
            )
          )}
        </div>

        {isWaiting ? (
          <p role="status" className="flex w-fit items-center gap-2.5 rounded-lg rounded-tl-none bg-surface p-3 text-muted">
            <span aria-hidden className="flex gap-1">
              {[0, 1, 2].map((dot) => (
                <span key={dot} style={{ animationDelay: `${dot * 160}ms` }} className="size-2 animate-pulse rounded-full bg-primary" />
              ))}
            </span>
            Searching the marketplace
          </p>
        ) : null}

        {isUnanswered ? (
          <div role="alert" className="max-w-[88%] rounded-lg rounded-tl-none bg-danger-soft p-3 text-danger">
            <p>{error || 'This question was not answered yet.'}</p>
            <Button variant="danger-outline" size="sm" className="mt-2" onClick={() => void requestAnswer()}>
              <RotateCcw aria-hidden /> Try again
            </Button>
          </div>
        ) : null}

        {last?.role === 'assistant' && !isWaiting && last.suggestions.length > 0 ? (
          <Suggestions questions={last.suggestions} onPick={ask} />
        ) : null}
        <div ref={end} />
      </div>

      <form onSubmit={handleSubmit} className="border-t bg-surface p-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={input}
            rows={1}
            value={draft}
            maxLength={MAX_LENGTH}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Your message"
            placeholder="What are you looking for?"
            className="field-sizing-content max-h-28 min-h-10 flex-1 resize-none rounded-lg border bg-background px-3 py-2 placeholder:text-muted"
          />
          <Button type="submit" size="icon" aria-label="Send" disabled={isWaiting || !draft.trim()}>
            <SendHorizontal aria-hidden />
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted">AI can make mistakes. Check the listing before you pay.</p>
      </form>
    </section>
  );
}
