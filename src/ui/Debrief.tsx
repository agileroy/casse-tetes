import { DEBRIEF_QUESTIONS } from '../game/content';
import { formatDuration, GameEvent, teamMetrics } from '../game/metrics';
import { Board, Room, teamLabel, useAllBoards } from '../room';

export function seatNames(room: Room, teamId: string): string[] {
  const t = room.teams[teamId];
  return Array.from({ length: 5 }, (_, s) => room.participants[t?.seats[String(s)] ?? '']?.name ?? `Place ${s + 1}`);
}

export function TeamStats({ title, names, events, doneMs, manual }: { title: string; names: string[]; events: GameEvent[]; doneMs: number | null; manual?: boolean }) {
  const m = teamMetrics(events, doneMs);
  return (
    <section className="card stack">
      <div className="row spread">
        <h2>{title}</h2>
        {m.doneMs !== null ? (
          <span className="pill ok">Réussi{manual ? ' (validé par l’animateur)' : ''}</span>
        ) : (
          <span className="pill off">Non terminé</span>
        )}
      </div>
      <dl className="stats">
        <div>
          <dt>Temps</dt>
          <dd>{m.doneMs !== null ? formatDuration(m.doneMs) : '–'}</dd>
        </div>
        <div>
          <dt>Pièces données</dt>
          <dd>{m.gives}</dd>
        </div>
        <div>
          <dt>Premier don</dt>
          <dd>{m.firstGiveMs !== null ? formatDuration(m.firstGiveMs) : '–'}</dd>
        </div>
        <div>
          <dt>Carrés justes défaits</dt>
          <dd>{m.broken.length}</dd>
        </div>
      </dl>
      <table className="data">
        <thead>
          <tr>
            <th>Joueur</th>
            <th className="num">Données</th>
            <th className="num">Reçues</th>
          </tr>
        </thead>
        <tbody>
          {m.perSeat.map((p, s) => (
            <tr key={s}>
              <td>{names[s]}</td>
              <td className="num">{p.given}</td>
              <td className="num">{p.received}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {m.broken.length > 0 && (
        <ul className="rules-list small">
          {m.broken.map((b, i) => (
            <li key={i}>
              {names[b.seat]} : carré juste à {formatDuration(b.validAt)}, défait à {formatDuration(b.brokenAt)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function TeamDebrief({ room, teamId, board }: { room: Room; teamId: string; board: Board | undefined }) {
  const team = room.teams[teamId];
  return (
    <TeamStats title={teamLabel(teamId)} names={seatNames(room, teamId)} events={board?.events ?? []} doneMs={team.doneMs ?? null} manual={team.manual} />
  );
}

export function DebriefQuestions() {
  return (
    <section className="card stack">
      <h2>Pour en parler</h2>
      <ul className="questions">
        {DEBRIEF_QUESTIONS.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </section>
  );
}

export function Debrief({ room }: { room: Room }) {
  const boards = useAllBoards(room.code);
  const teams = Object.keys(room.teams).sort();
  return (
    <div className="stack" style={{ gap: 20 }}>
      <h1>Débrief</h1>
      <div className="teams-grid">
        {teams.map((t) => (
          <TeamDebrief key={t} room={room} teamId={t} board={boards[t]} />
        ))}
      </div>
      <DebriefQuestions />
    </div>
  );
}
