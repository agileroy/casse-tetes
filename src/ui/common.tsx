import { useState } from 'react';
import { RULES, RULES_SHORT } from '../game/content';

export function Brand({ subtitle }: { subtitle?: string }) {
  return (
    <a className="brand" href="#/" style={{ color: 'inherit', textDecoration: 'none' }}>
      <div className="brand-mark" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24">
          <path d="M3 3h9L3 12z" fill="#fde68a" />
          <path d="M12 3h9v9h-9z" fill="#fff" />
          <path d="M3 12l9-9v18H3z" fill="#fef3c7" opacity="0.8" />
          <path d="M12 12h9v9h-9z" fill="#fde68a" />
        </svg>
      </div>
      <div>
        <div className="brand-name">Casse-têtes</div>
        {subtitle && <div className="small muted">{subtitle}</div>}
      </div>
    </a>
  );
}

export function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="page">
      <Brand />
      <div className="card stack" style={{ maxWidth: 560 }}>{children}</div>
    </main>
  );
}

export function RulesCard({ title = 'Les règles' }: { title?: string }) {
  return (
    <section className="card stack">
      <h2>{title}</h2>
      <p style={{ margin: 0, lineHeight: 1.45 }}>
        <strong>Objectif : </strong>
        {RULES.objective}
      </p>
      <ul className="rules-list">
        {RULES.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </section>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="btn soft small"
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(
          () => {
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          },
          () => undefined,
        );
      }}
    >
      {done ? 'Copié' : label}
    </button>
  );
}

export const KIT_URL = `${import.meta.env.BASE_URL}kit-5-carres.pdf`;

/** Rappel des règles, en une ligne de pastilles, sur l'écran de jeu. */
export function RulesStrip() {
  return (
    <ul className="rules-strip" aria-label="Rappel des règles">
      {RULES_SHORT.map((r) => (
        <li key={r.text} className={r.allowed ? 'ok' : ''}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {r.allowed ? <path d="M3 8.5l3 3 7-7" /> : <path d="M4 4l8 8M12 4l-8 8" />}
          </svg>
          {r.text}
        </li>
      ))}
    </ul>
  );
}
