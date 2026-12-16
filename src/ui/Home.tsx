import { FormEvent, useEffect, useState } from 'react';
import { createRoom, normalizeCode, roomExists, sweepMyExpiredRooms } from '../room';
import { Brand, KIT_URL, RulesCard } from './common';

export function Home({ uid, go }: { uid: string; go: (hash: string) => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Ménage discret des salles de cet appareil créées il y a plus de 30 jours.
  useEffect(() => {
    void sweepMyExpiredRooms();
  }, [uid]);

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
      setError('Connexion impossible : vérifie ton réseau (le VPN de l’entreprise peut le bloquer), puis réessaie.');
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
      <div className="row spread">
        <Brand subtitle="Le jeu des 5 carrés" />
        <a className="btn ghost small" href="#/">
          Tous les casse-têtes
        </a>
      </div>
      <section className="hero stack">
        <p className="kicker">Le jeu des 5 carrés · en équipe</p>
        <h1>
          Cinq joueurs, quinze pièces, aucun mot.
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
          <RulesCard />
        </aside>
      </div>
    </main>
  );
}
