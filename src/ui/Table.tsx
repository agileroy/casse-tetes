import { PointerEvent as RPointerEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { clampToZone, ZONE_H, ZONE_W } from '../geometry/deal';
import { PIECES } from '../geometry/pieces';
import { snapPose } from '../geometry/snap';
import { normalizeAngle, placedPolygon, Pose, rotatePoint } from '../geometry/transform';
import type { Pieces, PieceState } from '../geometry/types';
import { BAND_BREAKPOINT, freeSpot, fromZone, LayoutName, LAYOUTS, posOf, seatAt, toZone, zoneContains, zoneRect } from '../game/layout';

export interface TableProps {
  pieces: Pieces;
  /** Place affichée « chez soi » (la sienne pour un joueur). */
  perspective: number;
  names: string[];
  absent?: boolean[];
  /** Le joueur assis à la place perspective peut manipuler ses pièces. */
  interactive: boolean;
  /** Vue animateur : anneau à cinq zones égales, sans commandes. */
  compact?: boolean;
  /** Impose une disposition (sinon : bande sous 820 px de large, anneau au-dessus). */
  layout?: LayoutName;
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
  angle0: number;
  rot0: number;
  pointers: Map<number, { x: number; y: number }>;
}

const THROTTLE_MS = 100;
const angleOf = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI;

/** Disposition selon la largeur réellement disponible. */
function useAutoLayout(ref: React.RefObject<HTMLDivElement>, forced?: LayoutName): LayoutName {
  const [name, setName] = useState<LayoutName>(forced ?? (window.innerWidth < BAND_BREAKPOINT ? 'band' : 'ring'));
  useLayoutEffect(() => {
    if (forced) return setName(forced);
    const el = ref.current;
    if (!el) return;
    const update = () => setName(el.clientWidth < BAND_BREAKPOINT ? 'band' : 'ring');
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, forced]);
  return name;
}

export function Table({ pieces, perspective, names, absent, interactive, compact, layout: forced, statusOk, onMove, onGive }: TableProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const layoutName = useAutoLayout(wrapRef, compact ? 'ring-equal' : forced);
  const L = LAYOUTS[layoutName];
  const mine = L.zones[0];
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [, force] = useState(0);
  const rerender = useCallback(() => force((n) => n + 1), []);
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const lastSent = useRef<{ t: number; timer: number | null }>({ t: 0, timer: null });

  const mySeat = perspective;
  /** Valeur locale affichée en attendant le serveur ; oubliée au bout de 3 s si le serveur l'a refusée. */
  const setOv = (id: string, ov: Override) => {
    setOverrides((o) => ({ ...o, [id]: { ...o[id], ...ov } }));
    window.setTimeout(
      () =>
        setOverrides((o) => {
          if (!o[id]) return o;
          const n = { ...o };
          delete n[id];
          return n;
        }),
      3000,
    );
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
  const zoneUnder = (x: number, y: number): number | null => {
    for (let k = 1; k < 5; k++) if (zoneContains(L.zones[k], x, y)) return k;
    return null;
  };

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
    const s = toSvg(e.clientX, e.clientY);
    const p = toZone(mine, s.x, s.y);
    const d = dragRef.current;
    if (d && d.id === id && d.mode === 'move' && !d.pointers.has(e.pointerId)) {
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
    const s = toSvg(e.clientX, e.clientY);
    const p = toZone(mine, s.x, s.y);
    d.pointers.set(e.pointerId, p);
    if (d.mode === 'move') {
      d.pose = { ...d.pose, x: p.x + d.offX, y: p.y + d.offY };
      const t = zoneUnder(s.x, s.y);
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
      const [rest] = [...d.pointers.values()];
      d.mode = 'move';
      d.offX = d.pose.x - rest.x;
      d.offY = d.pose.y - rest.y;
      return;
    }
    dragRef.current = null;
    setTarget(null);
    const s = toSvg(e.clientX, e.clientY);
    const k = d.mode === 'move' ? zoneUnder(s.x, s.y) : null;
    const giveTo = k === null ? null : seatAt(perspective, k);

    if (giveTo !== null && onGive) {
      const spot = freeSpot(pieces, giveTo, d.id);
      const z = maxZ + 1;
      setOv(d.id, { owner: giveTo, x: spot.x, y: spot.y, rot: d.pose.rot, flip: d.pose.flip, z });
      if (lastSent.current.timer) window.clearTimeout(lastSent.current.timer);
      onGive(d.id, giveTo, { ...spot, z });
      setSelected(null);
      return;
    }
    const inside = d.pose.x >= 0 && d.pose.x <= ZONE_W && d.pose.y >= 0 && d.pose.y <= ZONE_H;
    let final: Pose;
    if (d.mode === 'move' && !inside) {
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
  const { view: vb } = L;

  return (
    <div className="stack" style={{ gap: 8 }}>
      <div ref={wrapRef} className={`table-wrap layout-${layoutName}${compact ? ' compact' : ''}`}>
        <svg
          ref={svgRef}
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          role="img"
          aria-label="Table de jeu de l’équipe"
          data-layout={layoutName}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerDown={() => canAct && setSelected(null)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <defs>
            <filter id="paper-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0.35" dy="0.55" stdDeviation="0.3" floodColor="#3b2e1e" floodOpacity="0.35" />
            </filter>
          </defs>
          {L.table && <ellipse className="table-top" cx={L.table.cx} cy={L.table.cy} rx={L.table.rx} ry={L.table.ry} />}
          {L.hole && (
            <g>
              <ellipse className="table-hole" cx={L.hole.cx} cy={L.hole.cy} rx={L.hole.rx} ry={L.hole.ry} />
              <text className="hole-label" x={L.hole.cx} y={L.hole.cy + 1} textAnchor="middle">
                rien au centre
              </text>
            </g>
          )}
          {L.zones.map((z, k) => {
            const seat = seatAt(perspective, k);
            const r = zoneRect(z);
            const cls = ['zone', k === 0 && interactive ? 'mine' : '', target === k ? 'target' : '', statusOk?.[seat] ? 'status-ok' : '']
              .filter(Boolean)
              .join(' ');
            const label = `${names[seat] ?? `Place ${seat + 1}`}${k === 0 && interactive ? ' (vous)' : ''}${absent?.[seat] ? ' · absent' : ''}`;
            return (
              <g key={k}>
                <rect className={cls} data-k={k} data-seat={seat} x={r.x} y={r.y} width={r.w} height={r.h} rx={1.4} />
                <text className="zone-label" x={r.x + 0.6} y={r.y - 0.9} style={{ fontSize: L.label }}>
                  {label}
                </text>
              </g>
            );
          })}
          {ordered.map(([id, p]) => {
            const z = dragging?.id === id ? mine : L.zones[posOf(perspective, p.owner)];
            const isMine = canAct && p.owner === mySeat;
            const pts = placedPolygon(id, p)
              .map(([x, y]) => {
                const q = fromZone(z, x, y);
                return `${q.x.toFixed(3)},${q.y.toFixed(3)}`;
              })
              .join(' ');
            return (
              <polygon
                key={id}
                className={`piece ${p.shade}${isMine ? ' mine' : ''}${selected === id && isMine ? ' selected' : ''}`}
                points={pts}
                filter="url(#paper-shadow)"
                onPointerDown={isMine ? (e) => grab(e, id, 'move') : undefined}
              />
            );
          })}
          {selected && canAct && view[selected]?.owner === mySeat && (!dragging || dragging.mode !== 'move') && (() => {
            const p = view[selected];
            const [hx, hy] = rotatePoint([0, -(PIECES[selected].radius + 2.2)], p.rot);
            const c = fromZone(mine, p.x, p.y);
            const h = fromZone(mine, p.x + hx, p.y + hy);
            return (
              <g>
                <line className="handle-line" x1={c.x} y1={c.y} x2={h.x} y2={h.y} />
                <circle className="handle" cx={h.x} cy={h.y} r={1.3 * Math.max(1, mine.s * 0.8)} onPointerDown={(e) => grab(e, selected, 'rotate')}>
                  <title>Faire pivoter</title>
                </circle>
              </g>
            );
          })()}
        </svg>
      </div>
      {interactive && onMove && !compact && (
        <>
          <div className="toolbar">
            <button className="btn soft small" type="button" disabled={!selected} onClick={() => transformSelected((p) => ({ ...p, rot: normalizeAngle(p.rot - 45) }))}>
              ↺ 45°
            </button>
            <button className="btn soft small" type="button" disabled={!selected} onClick={() => transformSelected((p) => ({ ...p, rot: normalizeAngle(p.rot + 45) }))}>
              ↻ 45°
            </button>
            <button className="btn soft small" type="button" disabled={!selected} onClick={() => transformSelected((p) => ({ ...p, flip: !p.flip }))}>
              Retourner
            </button>
            <button className="btn soft small help-btn" type="button" aria-expanded={help} aria-label="Aide" onClick={() => setHelp((h) => !h)}>
              ?
            </button>
          </div>
          {help && (
            <p className="small muted help-text">
              Glisse une pièce pour la déplacer, la poignée blanche pour la faire pivoter (<span className="kbd">Q</span> <span className="kbd">E</span> par 45°,{' '}
              <span className="kbd">F</span> pour retourner, deux doigts sur tablette). Pour donner une pièce, lâche-la sur la zone d’un coéquipier.
            </p>
          )}
        </>
      )}
    </div>
  );
}
