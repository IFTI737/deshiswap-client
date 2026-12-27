'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { openAssistant, STARTER_QUESTIONS } from '@/lib/assistant';

/** Home page section that sends a question to the assistant. */
export function AskAssistant() {
  const [question, setQuestion] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    openAssistant(question.trim());
    setQuestion('');
  };

  return (
    <section className="bg-primary-dark text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">Describe it. The assistant finds it.</h2>
          <p className="mt-3 max-w-md text-white/80">
            Our AI understands what you mean, not only the words you type. It searches the listings on DeshiSwap and shows only products
            you can really buy.
          </p>
        </div>
        <div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-card bg-white p-2 sm:flex-row">
            <input
              value={question}
              maxLength={500}
              onChange={(event) => setQuestion(event.target.value)}
              aria-label="Ask the assistant"
              placeholder="A bicycle for campus, around 15,000 BDT"
              className="h-12 min-w-0 flex-1 rounded-lg px-3 text-lg text-ink placeholder:text-muted"
            />
            <Button type="submit" variant="accent" size="lg">
              Ask AI <ArrowRight aria-hidden />
            </Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {STARTER_QUESTIONS.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => openAssistant(starter)}
                className="rounded-lg border border-white/30 px-3 py-1.5 text-left text-sm font-medium transition-colors hover:border-white hover:bg-white/10"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
