import { useState } from 'react';
import { isZoneSquare } from '../geometry/validate';
import { elapsed, formatDuration } from '../game/metrics';
import {
  backToLobby,
  finishGame,
  formTeamsNow,
  markDone,
  pauseGame,
  resumeGame,
  Room,
  roomUrl,
  seatObserver,
  setObserverTeam,
  startGame,
  teamLabel,
  useAllBoards,
  useNow,
  whereIs,
} from '../room';
import { Brand, CopyButton, KIT_URL, RulesCard } from './common';
import { Debrief, seatNames } from './Debrief';
import { Table } from './Table';

function Header({ room }: { room: Room }) {
  const now = useNow();
  const labels = { lobby: 'Salle d’attente', playing: 'Partie en cours', paused: 'En pause', finished: 'Partie terminée' };
  return (
    <header className="topbar">
      <div className="row">
        <strong>Animateur</strong>
        <span className="muted">
          Salle <span className="mono">{room.code}</span> · {labels[room.status]}
        </span>
      </div>
      {room.status !== 'lobby' && <span className="timer">{formatDuration(elapsed(room.clock, now))}</span>}
    </header>
  );
}

function Lobby({ room }: { room: Room }) {
  const people = Object.entries(room.participants).filter(([u]) => u !== room.facilitator);
  const teamIds = Object.keys(room.teams).sort();
  const unassigned = people.filter(([u]) => !whereIs(room, u).team);
  const [busy, setBusy] = useState(false);
  const run = (f: () => Promise<unknown>) => {
    setBusy(true);
    f().finally(() => setBusy(false));
  };
  return (
    <div className="layout">
      <div className="main">
        <section className="card stack">
          <h2>Inviter les participants</h2>
          <div className="row">
            <span className="code-big">{room.code}</span>
            <CopyButton text={roomUrl(room.code)} label="Copier le lien" />
          </div>
          <p className="small muted" style={{ margin: 0 }}>
            {roomUrl(room.code)}
          </p>
        </section>
        <section className="card stack">
          <div className="row spread">
            <h2>Participants ({people.length})</h2>
            <button className="btn" type="button" disabled={busy || people.length < 5} onClick={() => run(() => formTeamsNow(room))}>
              {teamIds.length ? 'Refaire les équipes' : 'Former les équipes'}
            </button>
          </div>
          {people.length < 5 && <p className="small muted" style={{ margin: 0 }}>Il faut au moins 5 participants.</p>}
          <ul className="people">
            {people.map(([u, p]) => (
              <li key={u} className={p.online === false ? 'away' : ''}>
                {p.name}
              </li>
            ))}
            {people.length === 0 && <li>En attente des participants…</li>}
          </ul>
        </section>
        {teamIds.length > 0 && (
          <section className="stack">
            <div className="teams-grid">
              {teamIds.map((t) => (
                <TeamCard key={t} room={room} teamId={t} />
              ))}
            </div>
            {unassigned.length > 0 && <Unassigned room={room} people={unassigned} />}
            <div className="row">
              <button className="btn accent" type="button" disabled={busy} onClick={() => run(() => startGame(room))}>
                Démarrer la partie
              </button>
              <span className="small muted">Les pièces sont distribuées au hasard, 3 par joueur.</span>
            </div>
          </section>
        )}
      </div>
      <aside className="side">
        <RulesCard title="Règles à lire à voix haute" />
        <section className="card stack">
          <h2>Conseils</h2>
          <ul className="rules-list small">
            <li>Demande de couper micros et caméras pendant la partie, ou au moins de ne rien dire.</li>
            <li>Les joueurs ne savent pas si leur carré est juste : seule la victoire de toute l’équipe s’affiche.</li>
            <li>Ton navigateur n’est pas nécessaire au déroulé : la partie continue si tu le fermes.</li>
          </ul>
          <a className="small" href={KIT_URL} download>
            Kit pour jouer en salle (PDF)
          </a>
        </section>
      </aside>
    </div>
  );
}

function TeamCard({ room, teamId }: { room: Room; teamId: string }) {
  const t = room.teams[teamId];
  const names = seatNames(room, teamId);
  const observers = Object.keys(t.observers).map((u) => room.participants[u]?.name ?? '?');
  return (
    <section className="card stack">
      <h3>{teamLabel(teamId)}</h3>
      <ul className="people">
        {names.map((n, s) => (
          <li key={s}>{n}</li>
        ))}
      </ul>
      {observers.length > 0 && <p className="small muted" style={{ margin: 0 }}>Observateurs : {observers.join(', ')}</p>}
    </section>
  );
}

function Unassigned({ room, people }: { room: Room; people: [string, { name: string }][] }) {
  const teamIds = Object.keys(room.teams).sort();
  return (
    <section className="card stack">
      <h3>Arrivés après le tirage</h3>
      {people.map(([u, p]) => (
        <div className="row" key={u}>
          <span>{p.name}</span>
          <select className="inline" value="" onChange={(e) => setObserverTeam(room, u, e.target.value || null)} aria-label={`Équipe de ${p.name}`}>
            <option value="">Observer l’équipe…</option>
            {teamIds.map((t) => (
              <option key={t} value={t}>
                {teamLabel(t)}
              </option>
            ))}
          </select>
        </div>
      ))}
    </section>
  );
}

function Running({ room }: { room: Room }) {
  const boards = useAllBoards(room.code);
  const [showStatus, setShowStatus] = useState(false);
  const teamIds = Object.keys(room.teams).sort();
  const people = Object.entries(room.participants).filter(([u]) => u !== room.facilitator);
  const unassigned = people.filter(([u]) => !whereIs(room, u).team);
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="row spread">
        <div className="row">
          {room.status === 'playing' ? (
            <button className="btn" type="button" onClick={() => pauseGame(room)}>
              Pause
            </button>
          ) : (
            <button className="btn accent" type="button" onClick={() => resumeGame(room)}>
              Reprendre
            </button>
          )}
          <button className="btn ghost" type="button" onClick={() => finishGame(room)}>
            Terminer la partie
          </button>
        </div>
        <label className="check">
          <input type="checkbox" checked={showStatus} onChange={(e) => setShowStatus(e.target.checked)} />
          Afficher l’état des carrés (à ne pas montrer aux joueurs)
        </label>
      </div>
      {unassigned.length > 0 && <Unassigned room={room} people={unassigned} />}
      <div className="teams-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))' }}>
        {teamIds.map((t) => {
          const team = room.teams[t];
          const board = boards[t];
          const names = seatNames(room, t);
          const absent = names.map((_, s) => room.participants[team.seats[String(s)]]?.online === false);
          const statusOk = showStatus && board ? names.map((_, s) => isZoneSquare(board.pieces, s)) : undefined;
          const observers = Object.keys(team.observers);
          return (
            <section key={t} className="card stack">
              <div className="row spread">
                <h3>{teamLabel(t)}</h3>
                {team.doneMs !== undefined ? (
                  <span className="pill ok">Réussi en {formatDuration(team.doneMs)}</span>
                ) : (
                  <button className="btn soft small" type="button" onClick={() => markDone(room, t, true)} disabled={room.status !== 'playing'}>
                    Valider à la main
                  </button>
                )}
              </div>
              {board && <Table pieces={board.pieces} perspective={0} names={names} absent={absent} interactive={false} compact statusOk={statusOk} />}
              {absent.some(Boolean) && observers.length > 0 && (
                <div className="stack small">
                  {absent.map((a, s) =>
                    a ? (
                      <div className="row" key={s}>
                        <span>{names[s]} est absent :</span>
                        <select className="inline" value="" onChange={(e) => e.target.value && seatObserver(room, t, s, e.target.value)}>
                          <option value="">Le remplacer par…</option>
                          {observers.map((u) => (
                            <option key={u} value={u}>
                              {room.participants[u]?.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null,
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function FacilitatorView({ room, uid }: { room: Room; uid: string }) {
  if (room.facilitator !== uid) {
    return (
      <main className="page">
        <Brand />
        <p className="card">Cette page est réservée à l’animateur de la salle {room.code}.</p>
      </main>
    );
  }
  return (
    <main className="page">
      <Brand subtitle="Le jeu des 5 carrés · animateur" />
      <Header room={room} />
      {room.status === 'lobby' && <Lobby room={room} />}
      {(room.status === 'playing' || room.status === 'paused') && <Running room={room} />}
      {room.status === 'finished' && (
        <>
          <Debrief room={room} />
          <div className="row">
            <button className="btn accent" type="button" onClick={() => backToLobby(room)}>
              Nouvelle partie
            </button>
            <span className="small muted">Retour à la salle d’attente, équipes conservées : tu pourras les refaire.</span>
          </div>
        </>
      )}
    </main>
  );
}
