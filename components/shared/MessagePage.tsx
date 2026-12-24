import type { ReactNode } from 'react';

/** Full page message for 404, unauthorized and unexpected errors. */
export function MessagePage({ code, title, text, children }: { code: string; title: string; text: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="price-tag text-5xl">{code}</p>
      <h1 className="mt-7 text-4xl font-bold">{title}</h1>
      <p className="mt-3 text-lg text-muted">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
