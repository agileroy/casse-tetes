import { useCallback, useEffect, useRef, useState } from 'react';
import { dealPieces, SEATS, ZONE_H, ZONE_W } from '../geometry/deal';
import { PIECE_DEFS, PIECES, SIDE } from '../geometry/pieces';
import type { Pieces, PieceState } from '../geometry/types';
import { isZoneSquare } from '../geometry/validate';
import { formatDuration, GameEvent } from '../game/metrics';
import { DebriefQuestions, TeamStats } from './Debrief';
import { Table } from './Table';
import { RulesStrip } from './common';
import { Confetti, SoundToggle, useCelebration } from './celebrate';

const NAMES = Array.from({ length: SEATS }, (_, s) => `Joueur ${s + 1}`);

/** Les 5 carrés justes, chacun au centre de la zone de la place correspondante. */
function solvedPieces(current: Pieces): Pieces {
  const out: Pieces = {};
  for (const d of PIECE_DEFS) {
    const [hx, hy] = PIECES[d.id].home;
    out[d.id] = {
      ...current[d.id],
      owner: d.square - 1,
      x: ZONE_W / 2 + hx - SIDE / 2,
      y: ZONE_H / 2 + hy - SIDE / 2,
      rot: 0,
      flip: false,
    };
  }
  return out;
}

const zonesOk = (pieces: Pieces) => NAMES.map((_, s) => isZoneSquare(pieces, s));

/**
 * Mode test : une seule personne joue les 5 places, dans son navigateur, sans Firebase.
 * Mêmes règles que le vrai jeu ; seules les pièces du joueur choisi sont manipulables.
 */
export function TestMode() {
  const [pieces, setPieces] = useState<Pieces>(() => dealPieces());
  const [seat, setSeat] = useState(0);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [doneMs, setDoneMs] = useState<number | null>(null);
  const [showStatus, setShowStatus] = useState(false);
  const [debrief, setDebrief] = useState(false);
  const [now, setNow] = useState(Date.now());
  const prevOk = useRef<boolean[]>(zonesOk(pieces));
  const t = useCallback(() => Date.now() - startedAt, [startedAt]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  // Carrés justes ou défaits (pour le débrief) et victoire
  useEffect(() => {
    if (doneMs !== null) return;
    const ok = zonesOk(pieces);
    const changes: GameEvent[] = [];
    ok.forEach((v, s) => {
      if (v !== prevOk.current[s]) changes.push({ t: t(), type: v ? 'valid' : 'broken', seat: s });
    });
    prevOk.current = ok;
    if (changes.length) setEvents((e) => [...e, ...changes]);
    if (ok.every(Boolean)) setDoneMs(t());
  }, [pieces, doneMs, t]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const n = Number(e.key);
      if (n >= 1 && n <= SEATS) setSeat(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const done = doneMs !== null;
  const celebrating = useCelebration(done);

  const onMove = (id: string, fields: Partial<PieceState>) =>
    setPieces((p) => (p[id]?.owner === seat && !done ? { ...p, [id]: { ...p[id], ...fields } } : p));

  const onGive = (id: string, to: number, pos: { x: number; y: number; z: number }) => {
    if (done || pieces[id]?.owner !== seat) return;
    setPieces((p) => ({ ...p, [id]: { ...p[id], owner: to, ...pos } }));
    setEvents((e) => [...e, { t: t(), type: 'give', seat, to, piece: id }]);
  };

  function restart() {
    const next = dealPieces();
    prevOk.current = zonesOk(next);
    setPieces(next);
    setEvents([]);
    setDoneMs(null);
    setDebrief(false);
    setSeat(0);
    setStartedAt(Date.now());
  }

  const counts = NAMES.map((_, s) => Object.values(pieces).filter((p) => p.owner === s).length);
  const statusOk = showStatus ? zonesOk(pieces) : undefined;

  return (
    <main className="page" style={{ gap: 14 }}>
      <header className="topbar compact-bar">
        <a className="topbar-home" href="#/carres" aria-label="Quitter le mode test">
          ←
        </a>
        <span className="pill test-pill">Mode test</span>
        <div className="seat-pills" role="group" aria-label="Joueur affiché (touches 1 à 5)">
          {NAMES.map((n, s) => (
            <button
              key={s}
              type="button"
              className={`seat-pill${s === seat ? ' active' : ''}`}
              aria-pressed={s === seat}
              aria-label={`${n}, ${counts[s]} pièces`}
              title={`${n} · ${counts[s]} pièces`}
              onClick={() => setSeat(s)}
            >
              {s + 1}
            </button>
          ))}
        </div>
        <span className="timer" aria-label="Temps écoulé">{formatDuration(doneMs ?? now - startedAt)}</span>
        <SoundToggle />
      </header>
      <RulesStrip />

      {debrief ? (
        <div className="stack" style={{ gap: 20 }}>
          <TeamStats title="Débrief de la partie de test" names={NAMES} events={events} doneMs={doneMs} />
          <DebriefQuestions />
          <div className="row">
            <button className="btn accent" type="button" onClick={restart}>
              Nouvelle partie de test
            </button>
            <button className="btn soft" type="button" onClick={() => setDebrief(false)}>
              Revenir à la table
            </button>
          </div>
        </div>
      ) : (
        <>
          <div style={{ position: 'relative' }}>
            <Table key={seat} pieces={pieces} perspective={seat} names={NAMES} interactive={!done} statusOk={statusOk} onMove={onMove} onGive={onGive} />
            {celebrating && <Confetti />}
            {done && (
              <div className="overlay">
                <div className="stack celebrate-pop" style={{ alignItems: 'center' }}>
                  <h2>Bravo, les 5 carrés sont complets&nbsp;!</h2>
                  <p style={{ fontSize: 20, margin: 0 }}>
                    Temps : <strong className="mono">{formatDuration(doneMs!)}</strong>
                  </p>
                  <div className="row" style={{ justifyContent: 'center' }}>
                    <button className="btn accent" type="button" onClick={() => setDebrief(true)}>
                      Voir le débrief
                    </button>
                    <button className="btn soft" type="button" onClick={restart}>
                      Nouvelle partie de test
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <section className="card row spread test-tools">
            <div className="row">
              <button className="btn soft small" type="button" onClick={restart}>
                Nouvelle distribution
              </button>
              <button className="btn soft small" type="button" onClick={() => setPieces((p) => solvedPieces(p))} disabled={done}>
                Placer la solution
              </button>
            </div>
            <label className="check">
              <input type="checkbox" checked={showStatus} onChange={(e) => setShowStatus(e.target.checked)} />
              Afficher l’état des carrés
            </label>
          </section>
        </>
      )}
    </main>
  );
}
