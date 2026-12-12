import { PointerEvent as RPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clampToZone, ZONE_H, ZONE_W } from '../geometry/deal';
import { PIECES } from '../geometry/pieces';
import { snapPose } from '../geometry/snap';
import { normalizeAngle, placedPolygon, Pose, rotatePoint } from '../geometry/transform';
import type { Pieces, PieceState } from '../geometry/types';
import { freeSpot, posOf, seatAt, VIEW_H, VIEW_W, zoneContains, ZONES } from '../game/layout';

export interface TableProps {
  pieces: Pieces;
  /** Place affichée en bas, en grand (la sienne pour un joueur). */
  perspective: number;
  names: string[];
  absent?: boolean[];
  /** Le joueur assis à la place perspective peut manipuler ses pièces. */
  interactive: boolean;
  compact?: boolean;
  /** Contour vert des zones justes (animateur, option). */
  statusOk?: boolean[];
  onMove?: (id: string, fields: Partial<PieceState>) => void;
  onGive?: (id: string, toSeat: number, pos: { x: number; y: number; z: number }) => void;
}

type Override = Partial<PieceState>;

interface Drag {
  id: string;
  mode: 'move' | 'rotate' | 'twist';
  start: PieceState;
  pose: Pose;
  offX: number;
  offY: number;
  /** Rotation : angle de départ du pointeur autour du centre. */
  angle0: number;
  rot0: number;
  pointers: Map<number, { x: number; y: number }>;
}

const THROTTLE_MS = 100;
const angleOf = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI;

export function Table({ pieces, perspective, names, absent, interactive, compact, statusOk, onMove, onGive }: TableProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [, force] = useState(0);
  const rerender = useCallback(() => force((n) => n + 1), []);
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const lastSent = useRef<{ t: number; timer: number | null }>({ t: 0, timer: null });

  const mySeat = perspective;
  /** Valeur locale affichée en attendant le serveur ; oubliée au bout de 3 s si le serveur l'a refusée. */
  const setOv = (id: string, ov: Override) => {
    setOverrides((o) => ({ ...o, [id]: { ...o[id], ...ov } }));
    window.setTimeout(() => setOverrides((o) => {
      if (!o[id]) return o;
      const n = { ...o };
      delete n[id];
      return n;
    }), 3000);
  };
  const view = useMemo(() => {
    const out: Pieces = {};
    for (const [id, p] of Object.entries(pieces)) out[id] = { ...p, ...overrides[id] };
    const d = dragRef.current;
    if (d && out[d.id]) out[d.id] = { ...out[d.id], ...d.pose };
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pieces, overrides, dragRef.current?.pose]);

  const maxZ = Math.max(0, ...Object.values(pieces).map((p) => p.z || 0));

  // Une pièce sélectionnée qui n'est plus à soi est désélectionnée
  useEffect(() => {
    if (selected && pieces[selected]?.owner !== mySeat) setSelected(null);
  }, [pieces, selected, mySeat]);

  // Quand le serveur a rattrapé une valeur locale, on l'oublie
  useEffect(() => {
    setOverrides((o) => {
      let changed = false;
      const next = { ...o };
      for (const [id, ov] of Object.entries(o)) {
        const p = pieces[id];
        if (!p) continue;
        const caught = Object.entries(ov).every(([k, v]) =>
          typeof v === 'number' ? Math.abs((p as any)[k] - v) < 1e-6 : (p as any)[k] === v,
        );
        if (caught) {
          delete next[id];
          changed = true;
        }
      }
      return changed ? next : o;
    });
  }, [pieces]);

  const toSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const m = svg.getScreenCTM();
    const p = m ? pt.matrixTransform(m.inverse()) : pt;
    return { x: p.x, y: p.y };
  };
  const myZone = ZONES[0];
  const toMine = (p: { x: number; y: number }) => ({ x: p.x - myZone.x, y: p.y - myZone.y });

  const send = (id: string, pose: Pose, now = false) => {
    if (!onMove) return;
    const st = lastSent.current;
    if (st.timer) window.clearTimeout(st.timer);
    const fire = () => {
      st.t = Date.now();
      st.timer = null;
      onMove(id, { x: pose.x, y: pose.y, rot: pose.rot, flip: pose.flip });
    };
    if (now || Date.now() - st.t >= THROTTLE_MS) fire();
    else st.timer = window.setTimeout(fire, THROTTLE_MS - (Date.now() - st.t));
  };

  const canAct = interactive && !!onMove;

  function grab(e: RPointerEvent, id: string, mode: 'move' | 'rotate') {
    if (!canAct || view[id]?.owner !== mySeat) return;
    e.preventDefault();
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    const p = toMine(toSvg(e.clientX, e.clientY));
    const d = dragRef.current;
    if (d && d.id === id && d.mode === 'move' && !d.pointers.has(e.pointerId)) {
      // Deuxième doigt sur la même pièce : rotation à deux doigts
      d.pointers.set(e.pointerId, p);
      const [a, b] = [...d.pointers.values()];
      d.mode = 'twist';
      d.angle0 = angleOf(b.x - a.x, b.y - a.y);
      d.rot0 = d.pose.rot;
      return;
    }
    const cur = view[id];
    const z = maxZ + 1;
    setOv(id, { z });
    onMove?.(id, { z });
    dragRef.current = {
      id,
      mode,
      start: cur,
      pose: { x: cur.x, y: cur.y, rot: cur.rot, flip: cur.flip },
      offX: cur.x - p.x,
      offY: cur.y - p.y,
      angle0: angleOf(p.x - cur.x, p.y - cur.y),
      rot0: cur.rot,
      pointers: new Map([[e.pointerId, p]]),
    };
    setSelected(id);
    rerender();
  }

  function move(e: RPointerEvent) {
    const d = dragRef.current;
    if (!d || !d.pointers.has(e.pointerId)) return;
    const svgPt = toSvg(e.clientX, e.clientY);
    const p = toMine(svgPt);
    d.pointers.set(e.pointerId, p);
    if (d.mode === 'move') {
      d.pose = { ...d.pose, x: p.x + d.offX, y: p.y + d.offY };
      let t: number | null = null;
      for (let k = 1; k < 5; k++) if (zoneContains(ZONES[k], svgPt.x, svgPt.y)) t = k;
      if (t !== target) setTarget(t);
    } else if (d.mode === 'rotate') {
      let rot = d.rot0 + angleOf(p.x - d.pose.x, p.y - d.pose.y) - d.angle0;
      if (e.shiftKey) rot = Math.round(rot / 15) * 15;
      d.pose = { ...d.pose, rot: normalizeAngle(rot) };
    } else {
      const [a, b] = [...d.pointers.values()];
      d.pose = { ...d.pose, rot: normalizeAngle(d.rot0 + angleOf(b.x - a.x, b.y - a.y) - d.angle0) };
    }
    send(d.id, d.pose);
    rerender();
  }

  function release(e: RPointerEvent) {
    const d = dragRef.current;
    if (!d || !d.pointers.has(e.pointerId)) return;
    d.pointers.delete(e.pointerId);
    if (d.mode === 'twist') {
      // Il reste un doigt : on reprend le déplacement
      const [rest] = [...d.pointers.values()];
      d.mode = 'move';
      d.offX = d.pose.x - rest.x;
      d.offY = d.pose.y - rest.y;
      return;
    }
    dragRef.current = null;
    setTarget(null);
    const svgPt = toSvg(e.clientX, e.clientY);
    let giveTo: number | null = null;
    if (d.mode === 'move') for (let k = 1; k < 5; k++) if (zoneContains(ZONES[k], svgPt.x, svgPt.y)) giveTo = seatAt(perspective, k);

    if (giveTo !== null && onGive) {
      const spot = freeSpot(pieces, giveTo, d.id);
      const z = maxZ + 1;
      setOv(d.id, { owner: giveTo, x: spot.x, y: spot.y, rot: d.pose.rot, flip: d.pose.flip, z });
      if (lastSent.current.timer) window.clearTimeout(lastSent.current.timer);
      onGive(d.id, giveTo, { ...spot, z });
      setSelected(null);
      return;
    }
    const centerInside = zoneContains({ x: 0, y: 0, s: 1 }, d.pose.x, d.pose.y);
    let final: Pose;
    if (d.mode === 'move' && !centerInside) {
      final = { x: d.start.x, y: d.start.y, rot: d.pose.rot, flip: d.pose.flip }; // lâchée hors de toute zone : retour
    } else {
      const neighbors = Object.entries(pieces)
        .filter(([id, p]) => id !== d.id && p.owner === mySeat)
        .map(([id, p]) => ({ id, pose: { ...p, ...overrides[id] } as Pose }));
      const snapped = snapPose(d.id, d.pose, neighbors);
      const [x, y] = clampToZone(snapped.x, snapped.y);
      final = { ...snapped, x, y };
    }
    setOv(d.id, final);
    send(d.id, final, true);
    rerender();
  }

  const transformSelected = useCallback(
    (f: (p: Pose) => Pose) => {
      if (!selected || !canAct) return;
      const cur = view[selected];
      if (!cur || cur.owner !== mySeat) return;
      const next = f({ x: cur.x, y: cur.y, rot: cur.rot, flip: cur.flip });
      setOv(selected, next);
      send(selected, next, true);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, canAct, view, mySeat],
  );

  useEffect(() => {
    if (!canAct) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'q') transformSelected((p) => ({ ...p, rot: normalizeAngle(p.rot - 45) }));
      else if (k === 'e') transformSelected((p) => ({ ...p, rot: normalizeAngle(p.rot + 45) }));
      else if (k === 'f') transformSelected((p) => ({ ...p, flip: !p.flip }));
      else if (k === 'escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canAct, transformSelected]);

  const ordered = Object.entries(view).sort((a, b) => (a[1].z || 0) - (b[1].z || 0));
  const dragging = dragRef.current;

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className={`table-wrap${compact ? ' compact' : ''}`}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="img"
          aria-label="Table de jeu de l’équipe"
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerDown={() => canAct && setSelected(null)}
          onContextMenu={(e) => e.preventDefault()}
        >
          {ZONES.map((z, k) => {
            const seat = seatAt(perspective, k);
            const cls = ['zone', k === 0 && interactive ? 'mine' : '', target === k ? 'target' : '', statusOk?.[seat] ? 'status-ok' : '']
              .filter(Boolean)
              .join(' ');
            const label = `${names[seat] ?? `Place ${seat + 1}`}${k === 0 && interactive ? ' (vous)' : ''}${absent?.[seat] ? ' · absent' : ''}`;
            return (
              <g key={k}>
                <rect className={cls} x={z.x} y={z.y} width={ZONE_W * z.s} height={ZONE_H * z.s} rx={1.5 * z.s} />
                <text className={`zone-label${compact ? ' small' : ''}`} x={z.x + 0.8} y={z.y - 0.9}>
                  {label}
                </text>
              </g>
            );
          })}
          {ordered.map(([id, p]) => {
            const isMineDrag = dragging?.id === id;
            const k = isMineDrag ? 0 : posOf(perspective, p.owner);
            const z = ZONES[k];
            const mine = canAct && p.owner === mySeat;
            const pts = placedPolygon(id, p)
              .map(([x, y]) => `${(x * z.s + z.x).toFixed(3)},${(y * z.s + z.y).toFixed(3)}`)
              .join(' ');
            return (
              <polygon
                key={id}
                className={`piece ${p.shade}${mine ? ' mine' : ''}${selected === id && mine ? ' selected' : ''}`}
                points={pts}
                onPointerDown={mine ? (e) => grab(e, id, 'move') : undefined}
              />
            );
          })}
          {selected && canAct && view[selected]?.owner === mySeat && (!dragging || dragging.mode !== 'move') && (() => {
            const p = view[selected];
            const [hx, hy] = rotatePoint([0, -(PIECES[selected].radius + 2.2)], p.rot);
            const cx = myZone.x + p.x;
            const cy = myZone.y + p.y;
            return (
              <g>
                <line className="handle-line" x1={cx} y1={cy} x2={cx + hx} y2={cy + hy} />
                <circle className="handle" cx={cx + hx} cy={cy + hy} r={1.3} onPointerDown={(e) => grab(e, selected, 'rotate')}>
                  <title>Faire pivoter</title>
                </circle>
              </g>
            );
          })()}
        </svg>
      </div>
      {interactive && onMove && !compact && (
        <div className="toolbar small">
          <button className="btn soft small" type="button" disabled={!selected} onClick={() => transformSelected((p) => ({ ...p, rot: normalizeAngle(p.rot - 45) }))}>
            ↺ 45°
          </button>
          <button className="btn soft small" type="button" disabled={!selected} onClick={() => transformSelected((p) => ({ ...p, rot: normalizeAngle(p.rot + 45) }))}>
            ↻ 45°
          </button>
          <button className="btn soft small" type="button" disabled={!selected} onClick={() => transformSelected((p) => ({ ...p, flip: !p.flip }))}>
            Retourner
          </button>
          <span className="muted">
            Glisse une pièce pour la déplacer, la poignée blanche pour la faire pivoter (<span className="kbd">Q</span> <span className="kbd">E</span> par
            45°, <span className="kbd">F</span> pour retourner). Pour donner une pièce, lâche-la sur la zone d’un coéquipier.
          </span>
        </div>
      )}
    </div>
  );
}

export const ZONE_SIZE = { w: ZONE_W, h: ZONE_H };
