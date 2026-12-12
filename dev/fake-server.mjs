// Faux serveur Realtime Database pour les essais locaux (npm run dev:fake), sans Firebase ni Java.
// Il applique les règles de sécurité de wip-limit-game (dossier voisin ../wip-limit-game) avec le simulateur
// de règles, pour vérifier que les écritures du jeu sont bien acceptées ou refusées comme en production.
import { existsSync, readFileSync } from 'node:fs';
import { WebSocketServer } from 'ws';
import { tryUpdate } from './rules-simulator.mjs';

const PORT = Number(process.env.FAKE_PORT || 9555);
const rulesPath = new URL('../../wip-limit-game/database.rules.json', import.meta.url);
const rulesFile = existsSync(rulesPath)
  ? JSON.parse(readFileSync(rulesPath, 'utf8'))
  : (console.warn('Règles de wip-limit-game introuvables : tout est permis'), { rules: { '.read': true, '.write': true } });

let db = null;
const seg = (p) => String(p).split('/').filter(Boolean);
const getAt = (tree, path) => {
  let n = tree;
  for (const s of seg(path)) {
    if (n === null || typeof n !== 'object' || !(s in n)) return null;
    n = n[s];
  }
  return n ?? null;
};
const related = (a, b) => {
  const x = seg(a).join('/');
  const y = seg(b).join('/');
  return x === y || x.startsWith(y ? `${y}/` : '') || y.startsWith(x ? `${x}/` : '');
};

const subs = new Set(); // { ws, path, subId, last }
const disconnects = new Map(); // ws → [{ path, value, uid }]
let denied = 0;

function notify(path) {
  for (const s of subs) {
    if (!related(s.path, path)) continue;
    const value = getAt(db, s.path);
    const json = JSON.stringify(value);
    if (json === s.last) continue;
    s.last = json;
    s.ws.send(JSON.stringify({ op: 'val', subId: s.subId, value }));
  }
}

function write(uid, base, changes) {
  const r = tryUpdate(rulesFile, db, { uid, now: Date.now() }, base, changes);
  if (!r.ok) {
    denied += 1;
    console.log(`refusé : ${uid} ${base} ${JSON.stringify(changes).slice(0, 160)}`);
    return false;
  }
  db = r.db;
  notify(base);
  return true;
}

const wss = new WebSocketServer({ port: PORT });
wss.on('connection', (ws) => {
  let uid = null;
  disconnects.set(ws, []);
  ws.on('message', (raw) => {
    const m = JSON.parse(String(raw));
    const reply = (extra) => ws.send(JSON.stringify({ op: 'reply', id: m.id, ...extra }));
    switch (m.op) {
      case 'hello':
        uid = m.uid;
        return reply({ ok: true });
      case 'sub': {
        const s = { ws, path: m.path, subId: m.subId, last: undefined };
        subs.add(s);
        s.last = JSON.stringify(getAt(db, m.path));
        ws.send(JSON.stringify({ op: 'val', subId: m.subId, value: getAt(db, m.path) }));
        return;
      }
      case 'unsub':
        for (const s of subs) if (s.ws === ws && s.subId === m.subId) subs.delete(s);
        return;
      case 'get':
        return reply({ ok: true, value: getAt(db, m.path) });
      case 'set':
        return reply({ ok: write(uid, m.path, { '': m.value }) });
      case 'update':
        return reply({ ok: write(uid, m.path, m.value) });
      case 'tx': {
        const cur = getAt(db, m.path);
        if (JSON.stringify(cur) !== JSON.stringify(m.expected)) return reply({ ok: false, retry: true, value: cur });
        return reply({ ok: write(uid, m.path, { '': m.value }) });
      }
      case 'ondisc':
        disconnects.get(ws).push({ path: m.path, value: m.value, uid });
        return reply({ ok: true });
      // Outils de test : lecture et écriture sans règles
      case 'admin-get':
        return reply({ ok: true, value: getAt(db, m.path), denied });
      case 'admin-set': {
        const segments = seg(m.path);
        const r = tryUpdate({ rules: { '.write': true } }, db, { uid: 'admin', now: Date.now() }, m.path, { '': m.value });
        db = r.db;
        notify(segments.join('/'));
        return reply({ ok: true });
      }
    }
  });
  ws.on('close', () => {
    for (const d of disconnects.get(ws) ?? []) write(d.uid, d.path, { '': d.value });
    disconnects.delete(ws);
    for (const s of subs) if (s.ws === ws) subs.delete(s);
  });
});
console.log(`Faux serveur Realtime Database sur ws://localhost:${PORT}`);
