import { useEffect, useState } from 'react';
import { ensureSignedIn } from './firebase';
import { normalizeCode, useRoom } from './room';
import { Centered } from './ui/common';
import { FacilitatorView } from './ui/Facilitator';
import { Home } from './ui/Home';
import { PlayerView } from './ui/Player';
import { TestMode } from './ui/TestMode';
import { MulesPuzzle } from './ui/MulesPuzzle';
import { Hub } from './ui/Hub';

function useHashRoute(): [string, (h: string) => void] {
  const read = () => window.location.hash.replace(/^#/, '') || '/';
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return [route, (h: string) => { window.location.hash = h; }];
}

function RoomRoute({ code, uid, facilitator, go }: { code: string; uid: string; facilitator: boolean; go: (h: string) => void }) {
  const { room, loading, missing } = useRoom(code);
  if (loading) return <Centered>Connexion à la salle…</Centered>;
  if (missing || !room) {
    return (
      <Centered>
        <p>Cette salle n’existe pas ou plus.</p>
        <div>
          <button className="btn" type="button" onClick={() => go('/carres')}>
            Retour à l’accueil
          </button>
        </div>
      </Centered>
    );
  }
  return facilitator ? <FacilitatorView room={room} uid={uid} /> : <PlayerView room={room} uid={uid} />;
}

export function App() {
  const [uid, setUid] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [route, go] = useHashRoute();

  // Le mode test et le casse-tête solo fonctionnent sans Firebase
  const testMode = route === '/test';
  const offline = testMode || route === '/mulets' || route === '/';
  useEffect(() => {
    if (offline || uid) return;
    ensureSignedIn()
      .then((u) => setUid(u.uid))
      .catch(() => setError('Service temps réel injoignable : vérifie ton réseau (le VPN de l’entreprise peut le bloquer) ou ouvre le jeu depuis ton téléphone, puis recharge la page.'));
  }, [offline, uid]);

  if (testMode) return <TestMode />;
  if (route === '/mulets') return <MulesPuzzle />;
  if (route === '/') return <Hub />;
  if (error) return <Centered><p className="error">{error}</p></Centered>;
  if (!uid) return <Centered>Ouverture de la salle…</Centered>;

  const m = route.match(/^\/(r|a)\/([A-Za-z]+)/);
  if (m) return <RoomRoute key={route} code={normalizeCode(m[2])} uid={uid} facilitator={m[1] === 'a'} go={go} />;
  if (route === '/carres') return <Home uid={uid} go={go} />;
  return <Hub />;
}
