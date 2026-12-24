import type { ReactNode } from 'react';

export function AuthShell({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12 sm:py-16">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">{description}</p>
      <div className="mt-7 rounded-card border bg-surface p-5 shadow-card sm:p-7">{children}</div>
    </div>
  );
}
