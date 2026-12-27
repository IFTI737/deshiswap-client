'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { MessageCircleQuestion } from 'lucide-react';
import { onOpenAssistant } from '@/lib/assistant';

// Loaded on the first click, so the chat does not slow down the pages.
const AssistantPanel = dynamic(() => import('./AssistantPanel').then((module) => module.AssistantPanel), { ssr: false });

export function AssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);
  const [request, setRequest] = useState({ id: 0, question: '' });
  const button = useRef<HTMLButtonElement>(null);

  const open = () => {
    setWasOpened(true);
    setIsOpen(true);
  };

  useEffect(
    () =>
      onOpenAssistant((question) => {
        if (question) setRequest(({ id }) => ({ id: id + 1, question }));
        open();
      }),
    []
  );

  const close = () => {
    setIsOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={open}
        hidden={isOpen}
        className="fixed right-4 bottom-4 z-30 flex h-13 items-center gap-2 rounded-lg bg-marigold px-4 font-semibold text-ink shadow-xl transition-colors hover:bg-[#e5a406] sm:right-5 sm:bottom-5"
      >
        <MessageCircleQuestion aria-hidden className="size-6" />
        Ask AI
      </button>
      {wasOpened ? <AssistantPanel isOpen={isOpen} request={request} onClose={close} /> : null}
    </>
  );
}
