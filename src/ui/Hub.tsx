import { PIECE_DEFS } from '../geometry/pieces';
import { MuleCard, RiderStrip } from '../puzzles/muleArt';
import { Brand } from './common';

/** Les 5 carrés reconstitués, en vignette. */
function SquaresArt() {
  const shades = ['clair', 'fonce', 'clair', 'fonce', 'clair', 'fonce', 'clair', 'clair', 'fonce', 'fonce', 'clair', 'fonce', 'fonce', 'clair', 'clair'];
  return (
    <svg viewBox="-2 -2 140 64" role="img" aria-label="Cinq carrés reconstitués à partir de quinze pièces">
      <defs>
        <filter id="hub-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.5" dy="0.8" stdDeviation="0.4" floodColor="#3b2e1e" floodOpacity="0.35" />
        </filter>
      </defs>
      {PIECE_DEFS.map((d, i) => {
        const col = (d.square - 1) % 3;
        const row = Math.floor((d.square - 1) / 3);
        const ox = row === 0 ? col * 46 + 2 : col * 46 + 25;
        const oy = row * 32 + (row === 0 ? 0 : 0);
        const tilt = [-6, 4, -3, 5, -4][d.square - 1];
        const pts = d.outline.map(([x, y]) => `${ox + x * 2.3},${oy + y * 2.3}`).join(' ');
        return (
          <g key={d.id} transform={`rotate(${tilt} ${ox + 13.8} ${oy + 13.8})`}>
            <polygon className={`piece ${shades[i]}`} points={pts} filter="url(#hub-shadow)" />
          </g>
        );
      })}
    </svg>
  );
}

function MulesArt() {
  return (
    <svg viewBox="-4 -4 118 62" role="img" aria-label="Une carte de mulet et la bande des cavaliers">
      <g transform="translate(0 2) translate(50 25) rotate(270) translate(-25 -50)">
        <MuleCard id="hub" />
      </g>
      <g transform="translate(92 2) rotate(8) scale(0.5)">
        <RiderStrip />
      </g>
    </svg>
  );
}

/** Accueil commun : les casse-têtes, seul ou en équipe. */
export function Hub() {
  return (
    <main className="page">
      <div className="home-top">
        <Brand subtitle="Seul ou en équipe" />
        <div className="home-links">
          <a className="toolbox-link" href="https://agileroy.github.io/outils/" title="Tous les outils de la boîte à outils">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
            <span>Boîte à outils</span>
          </a>
          <a className="toolbox-link feedback-link" href="https://www.linkedin.com/in/leroy-vincent/" target="_blank" rel="noopener" title="Signaler un bug ou partager une idée : écrivez-moi sur LinkedIn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.8A8 8 0 1 1 21 12z" /><path d="M9 10.5h6M9 13.5h4" /></svg>
            <span>Un bug, une idée ?</span>
          </a>
        </div>
      </div>
      <section className="hero hub-hero">
        <div className="stack">
          <h1>Casse-têtes, seul ou en équipe</h1>
          <p>
            Deux casse-têtes pour faire réfléchir : l’un se joue à cinq, sans un mot, l’autre se résout seul. Rien à installer, ils tournent dans le
            navigateur.
          </p>
        </div>
        <figure className="hero-video">
          <video controls playsInline preload="metadata" poster="video/tuto.jpg" aria-label="Tuto vidéo des Casse-têtes">
            <source src="video/tuto.mp4" type="video/mp4" />
            <track kind="captions" src="video/tuto.vtt" srcLang="fr" label="Français" default />
          </video>
        </figure>
      </section>
      <div className="games">
        <a className="game-card" href="#/carres">
          <div className="game-art">
            <SquaresArt />
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <div className="row">
              <span className="pill">En équipe</span>
              <span className="pill">5 joueurs</span>
              <span className="pill">20 à 40 min</span>
            </div>
            <h2>Le jeu des 5 carrés</h2>
            <p className="muted">
              Chacun doit reconstituer un carré. Personne ne peut parler, ni demander : on peut seulement donner ses pièces. À jouer à distance,
              avec un animateur, ou en salle avec le kit à imprimer.
            </p>
            <span className="btn accent">Jouer en équipe →</span>
          </div>
        </a>
        <a className="game-card" href="#/mulets">
          <div className="game-art">
            <MulesArt />
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <div className="row">
              <span className="pill">Seul</span>
              <span className="pill">5 à 15 min</span>
            </div>
            <h2>Les mulets de Sam Loyd</h2>
            <p className="muted">
              Deux mulets, deux cavaliers, trois cartes. Le casse-tête de 1858 qui a rendu fou des millions de joueurs : chaque cavalier doit être
              assis sur un mulet.
            </p>
            <span className="btn accent">Résoudre le casse-tête →</span>
          </div>
        </a>
      </div>
    </main>
  );
}
