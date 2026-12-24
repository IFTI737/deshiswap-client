const ICONS = {
  Facebook: 'M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.4-1.6 1.7-1.6h1.4V4.3c-.4-.1-1.3-.2-2.3-.2-2.4 0-3.9 1.4-3.9 4v2.4H7.7v3h2.7V21z',
  X: 'M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L1.8 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.3 4.7H5.5z',
  YouTube: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z',
} as const;

const LINKS: Record<keyof typeof ICONS, string> = {
  Facebook: 'https://www.facebook.com',
  X: 'https://x.com',
  YouTube: 'https://www.youtube.com',
};

export function SocialIcons() {
  return (
    <ul className="flex gap-2">
      {(Object.keys(ICONS) as (keyof typeof ICONS)[]).map((name) => (
        <li key={name}>
          <a
            href={LINKS[name]}
            target="_blank"
            rel="noreferrer"
            aria-label={name}
            className="grid size-10 place-items-center rounded-lg bg-white/10 transition-colors hover:bg-marigold hover:text-ink"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
              <path d={ICONS[name]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
