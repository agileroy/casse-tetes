import { FormEvent, useState } from 'react';
import { createRoom, normalizeCode, roomExists } from '../room';
import { Brand, KIT_URL, RulesCard } from './common';

export function Home({ uid, go }: { uid: string; go: (hash: string) => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function join(e: FormEvent) {
    e.preventDefault();
    const c = normalizeCode(code);
    if (c.length !== 4) return setError('Saisis le code de 4 lettres donné par ton animateur.');
    setBusy(true);
    setError('');
    try {
      if (!(await roomExists(c))) setError('Cette salle n’existe pas. Vérifie le code.');
      else go(`/r/${c}`);
    } catch {
      setError('Connexion impossible. Réessaie dans un instant.');
    } finally {
      setBusy(false);
    }
  }

  async function create() {
    setBusy(true);
    setError('');
    try {
      go(`/a/${await createRoom(uid)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Création impossible.');
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <Brand subtitle="Coopérer sans communiquer" />
      <section className="hero stack">
        <h1>
          Cinq joueurs, quinze pièces,
          <br />
          aucun mot.
        </h1>
        <p>
          Chacun doit reconstituer un carré. Personne ne peut parler, demander ni prendre : on peut seulement donner. Un jeu court pour voir le
          besoin des autres, et sentir ce que coûte de garder ses pièces.
        </p>
      </section>
      <div className="layout">
        <div className="main">
          <form className="card stack" onSubmit={join}>
            <h2>Rejoindre une partie</h2>
            <label className="field">
              Code de la salle
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ABCD"
                autoCapitalize="characters"
                autoComplete="off"
                maxLength={6}
                className="mono"
              />
            </label>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row">
              <button className="btn accent" type="submit" disabled={busy}>
                Rejoindre
              </button>
            </div>
          </form>
          <section className="card stack">
            <h2>Tu animes la session&nbsp;?</h2>
            <p className="muted" style={{ margin: 0 }}>
              Crée une salle et partage le lien. Les équipes de 5 sont tirées au hasard, les participants en plus deviennent observateurs. Compte 20 à
              40 minutes avec le débrief. Ordinateur ou tablette.
            </p>
            <div className="row">
              <button className="btn" type="button" onClick={create} disabled={busy}>
                Créer une salle
              </button>
              <a className="btn ghost" href={KIT_URL} download>
                Kit pour jouer en salle (PDF)
              </a>
            </div>
          </section>
        </div>
        <aside className="side">
          <section className="card stack">
            <h2>Essayer seul</h2>
            <p className="muted small" style={{ margin: 0 }}>
              Le mode test te fait jouer les 5 places à tour de rôle, dans ton navigateur : pratique pour découvrir les pièces ou préparer une session.
            </p>
            <div className="row">
              <a className="btn soft" href="#/test">
                Tester seul
              </a>
            </div>
          </section>
          <section className="card stack">
            <h2>Casse-tête solo</h2>
            <p className="muted small" style={{ margin: 0 }}>
              Les mulets de Sam Loyd (1858) : deux cartes de mulets, une bande de deux cavaliers. Arriveras-tu à mettre chaque cavalier sur un mulet ?
            </p>
            <div className="row">
              <a className="btn soft" href="#/mulets">
                Jouer aux mulets
              </a>
            </div>
          </section>
          <RulesCard />
        </aside>
      </div>
    </main>
  );
}
