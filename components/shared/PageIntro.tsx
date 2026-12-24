export function PageIntro({ title, description }: { title: string; description?: string }) {
  return (
    <header className="border-b bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-lg text-muted">{description}</p> : null}
      </div>
    </header>
  );
}
