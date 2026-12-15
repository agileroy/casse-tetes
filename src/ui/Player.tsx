import { FormEvent, useEffect, useRef, useState } from 'react';
import { isTeamDone, isZoneSquare } from '../geometry/validate';
import { formatDuration } from '../game/metrics';
import {
  Board,
  gameTime,
  givePiece,
  joinRoom,
  logEvent,
  markDone,
  movePiece,
  nameTaken,
  Room,
  teamLabel,
  useBoard,
  useNow,
  watchPresence,
  whereIs,
} from '../room';
import { elapsed } from '../game/metrics';
import { Brand, KIT_URL, RulesCard, RulesStrip } from './common';
import { Debrief, seatNames } from './Debrief';
import { Table } from './Table';
import { Confetti, SoundToggle, useCelebration } from './celebrate';

const NAME_KEY = 'fs-name';

function readName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

function NameForm({ room, uid }: { room: Room; uid: string }) {
  const [name, setName] = useState(readName);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 1 || n.length > 24) return setError('Choisis un pseudo de 1 à 24 caractères.');
    if (nameTaken(room, uid, n)) return setError('Ce pseudo est déjà pris dans la salle.');
    setBusy(true);
    try {
      await joinRoom(room.code, uid, n);
      try {
        localStorage.setItem(NAME_KEY, n);
      } catch {
        /* navigation privée */
      }
    } catch {
      setError('Connexion impossible : vérifie ton réseau (le VPN de l’entreprise peut le bloquer), puis réessaie.');
      setBusy(false);
    }
  }
  return (
    <main className="page">
      <Brand />
      <form className="card stack" style={{ maxWidth: 480 }} onSubmit={submit}>
        <h2>Ton pseudo</h2>
        <label className="field">
          Il sera visible des autres participants
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} autoFocus autoComplete="nickname" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button className="btn accent" type="submit" disabled={busy}>
            Entrer dans la salle
          </button>
        </div>
      </form>
    </main>
  );
}

/** Surveille sa propre zone et la victoire de l'équipe, sans rien afficher. */
function useWatchers(room: Room, teamId: string, seat: number | null, board: Board | null) {
  const prevOk = useRef<boolean | null>(null);
  const roomRef = useRef(room);
  const boardRef = useRef(board);
  const checked = useRef<Board | null>(null);
  roomRef.current = room;
  boardRef.current = board;
  useEffect(() => {
    if (seat === null) return;
    // Vérification au plus toutes les 700 ms, sur le dernier état reçu
    const id = window.setInterval(() => {
      const r = roomRef.current;
      const b = boardRef.current;
      if (!b || b === checked.current || r.status !== 'playing' || r.teams[teamId]?.doneMs !== undefined) return;
      checked.current = b;
      const ok = isZoneSquare(b.pieces, seat);
      if (prevOk.current !== null && prevOk.current !== ok) {
        logEvent(r, teamId, { t: gameTime(r), type: ok ? 'valid' : 'broken', seat }).catch(() => undefined);
      }
      prevOk.current = ok;
      if (ok && isTeamDone(b.pieces)) markDone(r, teamId).catch(() => undefined);
    }, 700);
    return () => window.clearInterval(id);
  }, [seat, teamId]);
}

function GameScreen({ room, uid, teamId, seat }: { room: Room; uid: string; teamId: string; seat: number | null }) {
  const board = useBoard(room.code, teamId);
  const now = useNow();
  useWatchers(room, teamId, seat, board);
  const team = room.teams[teamId];
  const names = seatNames(room, teamId);
  const absent = names.map((_, s) => room.participants[team.seats[String(s)]]?.online === false);
  const done = team.doneMs !== undefined;
  const interactive = seat !== null && room.status === 'playing' && !done;
  const celebrating = useCelebration(done);
  void uid;
  return (
    <main className="page" style={{ gap: 14 }}>
      <header className="topbar compact-bar">
        <strong>{teamLabel(teamId)}</strong>
        <span className="muted topbar-hint">{seat === null ? 'Observateur' : 'Aucun mot · on ne peut que donner'}</span>
        <span className="timer" aria-label="Temps écoulé">{formatDuration(elapsed(room.clock, now))}</span>
        <SoundToggle />
      </header>
      <RulesStrip />
      <div style={{ position: 'relative' }}>
        {board ? (
          <Table
            pieces={board.pieces}
            perspective={seat ?? 0}
            names={names}
            absent={absent}
            interactive={interactive}
            onMove={seat !== null ? (id, f) => movePiece(room.code, teamId, id, f).catch(() => undefined) : undefined}
            onGive={seat !== null ? (id, to, pos) => givePiece(room, teamId, id, seat, to, pos).catch(() => false) : undefined}
          />
        ) : (
          <p className="muted">Chargement de la table…</p>
        )}
        {celebrating && <Confetti />}
        {done && (
          <div className="overlay">
            <div className="stack celebrate-pop" style={{ alignItems: 'center' }}>
              <h2>Bravo, les 5 carrés sont complets&nbsp;!</h2>
              <p style={{ fontSize: 20, margin: 0 }}>
                Temps de l’équipe : <strong className="mono">{formatDuration(team.doneMs!)}</strong>
              </p>
              <p style={{ margin: 0 }}>Vous pouvez de nouveau parler. L’animateur lancera le débrief.</p>
            </div>
          </div>
        )}
        {!done && room.status === 'paused' && (
          <div className="overlay">
            <h2>Pause</h2>
          </div>
        )}
      </div>
    </main>
  );
}

function Waiting({ room, uid }: { room: Room; uid: string }) {
  const where = whereIs(room, uid);
  const me = room.participants[uid];
  const others = Object.entries(room.participants).filter(([u]) => u !== uid);
  return (
    <main className="page">
      <Brand subtitle={`Le jeu des 5 carrés · salle ${room.code}`} />
      <div className="layout">
        <div className="main">
          <section className="card stack">
            <h2>Bienvenue, {me?.name}</h2>
            {where.team ? (
              <p style={{ margin: 0 }}>
                Tu es dans l’<strong>{teamLabel(where.team).toLowerCase()}</strong>
                {where.seat === null ? ', comme observateur : tu regarderas ton équipe sans jouer.' : ', comme joueur.'} La partie démarre quand
                l’animateur la lance.
              </p>
            ) : room.status === 'lobby' ? (
              <p style={{ margin: 0 }}>L’animateur va former les équipes de 5 au hasard. Patiente un instant.</p>
            ) : (
              <p style={{ margin: 0 }}>La partie a commencé. L’animateur va te rattacher à une équipe, comme observateur.</p>
            )}
            <div>
              <h3 style={{ fontSize: 15, marginBottom: 8 }}>Dans la salle</h3>
              <ul className="people">
                {others.map(([u, p]) => (
                  <li key={u} className={p.online === false ? 'away' : ''}>
                    {p.name}
                  </li>
                ))}
                {others.length === 0 && <li>Personne d’autre pour l’instant</li>}
              </ul>
            </div>
          </section>
          <RulesCard />
        </div>
        <aside className="side">
          <section className="card stack">
            <h2>Sur la table</h2>
            <p className="small" style={{ margin: 0, lineHeight: 1.5 }}>
              Tu vois les zones de toute ton équipe, mais tu n’agis que dans la tienne. Tu peux déplacer, faire pivoter et retourner tes pièces. Pour
              donner une pièce, lâche-la sur la zone d’un coéquipier : le don est définitif. Il n’y a ni chat ni centre de table.
            </p>
            <a className="small" href={KIT_URL} download>
              Kit pour jouer en salle (PDF)
            </a>
          </section>
        </aside>
      </div>
    </main>
  );
}

export function PlayerView({ room, uid }: { room: Room; uid: string }) {
  const joined = !!room.participants[uid];
  useEffect(() => (joined ? watchPresence(room.code, uid) : undefined), [joined, room.code, uid]);
  if (!joined) return <NameForm room={room} uid={uid} />;
  if (room.status === 'finished')
    return (
      <main className="page">
        <Brand subtitle={`Le jeu des 5 carrés · salle ${room.code}`} />
        <Debrief room={room} />
      </main>
    );
  const where = whereIs(room, uid);
  if (room.status === 'lobby' || !where.team) return <Waiting room={room} uid={uid} />;
  return <GameScreen room={room} uid={uid} teamId={where.team} seat={where.seat} />;
}
