import { useEffect, useMemo, useRef, useState } from 'react';

const SOUND_KEY = 'casse-tetes-son';

export function soundOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

/** Petit air de victoire synthétisé (pas de fichier son) : un arpège joyeux, court et doux. */
export function playFanfare() {
  if (!soundOn()) return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.33, 0.5, 0.62];
    notes.forEach((f, i) => {
      const t = ctx.currentTime + times[i];
      const len = i === notes.length - 1 ? 0.6 : 0.16;
      for (const [type, gain] of [
        ['triangle', 1],
        ['sine', 0.5],
      ] as const) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.value = type === 'sine' ? f * 2 : f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + len + 0.05);
      }
    });
    window.setTimeout(() => ctx.close().catch(() => undefined), 1800);
  } catch {
    /* son indisponible : tant pis */
  }
}

/** Bouton son activé / coupé, mémorisé dans le navigateur. */
export function SoundToggle({ className = '' }: { className?: string }) {
  const [on, setOn] = useState(soundOn);
  return (
    <button
      type="button"
      className={`sound-toggle ${className}`}
      aria-pressed={on}
      aria-label={on ? 'Couper le son de victoire' : 'Activer le son de victoire'}
      title={on ? 'Son activé' : 'Son coupé'}
      onClick={() => {
        const next = !on;
        setOn(next);
        try {
          localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
        } catch {
          /* navigation privée */
        }
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
        {on ? <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /> : <path d="M16 9l6 6M22 9l-6 6" />}
      </svg>
    </button>
  );
}

const COLORS = ['#e3bd55', '#f6ecd6', '#a8481f', '#2f6b3d', '#c9a57a', '#3b2e1e'];

/** Pluie de confettis de papier, posée par-dessus un conteneur en position relative. */
export function Confetti({ count = 70 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 1.8 + Math.random() * 1.4,
        drift: (Math.random() - 0.5) * 120,
        spin: (Math.random() - 0.5) * 900,
        size: 7 + Math.random() * 9,
        color: COLORS[i % COLORS.length],
        shape: i % 3,
      })),
    [count],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className={`confetto shape-${b.shape}`}
          style={
            {
              left: `${b.left}%`,
              width: b.size,
              height: b.shape === 1 ? b.size * 0.5 : b.size,
              background: b.color,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
              '--drift': `${b.drift}px`,
              '--spin': `${b.spin}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Célébration quand `done` passe de faux à vrai pendant qu'on regarde : confettis et son.
 * Rien si la page s'ouvre sur une partie déjà gagnée.
 */
export function useCelebration(done: boolean): boolean {
  const prev = useRef(done);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (done && !prev.current) {
      setActive(true);
      playFanfare();
      const id = window.setTimeout(() => setActive(false), 4000);
      prev.current = done;
      return () => window.clearTimeout(id);
    }
    prev.current = done;
  }, [done]);
  return active;
}
