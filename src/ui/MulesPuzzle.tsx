import { PointerEvent as RPointerEvent, useEffect, useRef, useState } from 'react';
import { formatDuration } from '../game/metrics';
import { MuleCard, RiderStrip } from '../puzzles/muleArt';
import { AREA, initialState, isSolved, MuleState, norm, PieceId, SIZE, snap, snapAngle, solvedState } from '../puzzles/mules';
import { Brand } from './common';
import { Confetti, SoundToggle, useCelebration } from './celebrate';

const HINTS = [
  'Les cartes se déplacent et tournent : clique sur une carte, puis sur ↻ (ou double-clique dessus).',
  'Les mulets dessinés sur les cartes ne sont pas ceux que montent les cavaliers. Tourne une carte d’un quart de tour et regarde ses pattes.',
  'Tourne une carte des mulets d’un demi-tour, puis colle les deux cartes côte à côte, dans leur longueur.',
  'La bande des cavaliers se pose sur la jonction entre les deux cartes.',
];

interface Drag {
  id: PieceId;
  pointerId: number;
  /** move : déplacer la carte ; rotate : la faire pivoter à la main avec la poignée. */
  mode: 'move' | 'rotate';
  dx: number;
  dy: number;
  moved: boolean;
  /** Rotation : écart entre l'angle de la carte et celui du pointeur autour de son centre, au moment de la prise. */
  rotOffset: number;
}

const angleOf = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI;

/** Casse-tête des mulets, pour un joueur. */
export function MulesPuzzle() {
  const [state, setState] = useState<MuleState>(initialState);
  const [order, setOrder] = useState<PieceId[]>(['muleA', 'muleB']);
  const [selected, setSelected] = useState<PieceId | null>(null);
  const [moves, setMoves] = useState(0);
  const [hints, setHints] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [solvedAt, setSolvedAt] = useState<number | null>(null);
  const [showedSolution, setShowedSolution] = useState(false);
  const [now, setNow] = useState(Date.now());
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  /** Double clic ou double tape : géré à la main, car la capture du pointeur détourne l'événement dblclick. */
  const lastTap = useRef<{ id: PieceId; t: number } | null>(null);
  const solved = solvedAt !== null;
  /** Pas de fête quand on a demandé la solution. */
  const celebrating = useCelebration(solved && !showedSolution);

  /** Pixels à l'écran par unité du plateau : la poignée de rotation garde une taille utilisable au doigt. */
  const [ppu, setPpu] = useState(4);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const measure = () => svg.clientWidth && setPpu(svg.clientWidth / AREA.w);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);
  const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  /** Rayon de la poignée : 13 px à l'écran (17 px au doigt), zone de prise de 26 px (30 px au doigt). */
  const handleR = Math.max(3.2, (coarse ? 17 : 13) / ppu);
  const handleHit = Math.max(handleR, (coarse ? 30 : 26) / ppu);
  const handleGap = 7 / ppu;
  /** Pendant une rotation à la main, la poignée suit le doigt autour de la carte. */
  const [handleAngle, setHandleAngle] = useState<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (solved || !isSolved(state)) return;
    setSolvedAt(Date.now());
    setSelected(null);
  }, [state, solved]);


  const toSvg = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };

  const clamp = (v: number, max: number) => Math.min(max - 4, Math.max(4, v));

  function rotate(id: PieceId, delta: number) {
    if (solved) return;
    setState((s) => {
      const next = { ...s, [id]: { ...s[id], rot: norm(s[id].rot + delta) } };
      return { ...next, [id]: snap(next, id) };
    });
    setMoves((m) => m + 1);
  }

  function bringToFront(id: PieceId) {
    if (id !== 'riders') setOrder((o) => [...o.filter((x) => x !== id), id]);
  }

  function down(e: RPointerEvent, id: PieceId, mode: 'move' | 'rotate' = 'move') {
    if (solved) return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    const p = toSvg(e);
    const c = state[id];
    const a = angleOf(p.x - c.x, p.y - c.y);
    drag.current = { id, pointerId: e.pointerId, mode, dx: c.x - p.x, dy: c.y - p.y, moved: false, rotOffset: c.rot - a };
    if (mode === 'rotate') setHandleAngle(a);
    setSelected(id);
    bringToFront(id);
  }

  function move(e: RPointerEvent) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const p = toSvg(e);
    if (d.mode === 'rotate') {
      d.moved = true;
      setState((s) => {
        const c = s[d.id];
        // La carte suit l'angle du pointeur autour de son centre, depuis l'endroit où on a pris la poignée
        const a = angleOf(p.x - c.x, p.y - c.y);
        setHandleAngle(a);
        let rot = a + d.rotOffset;
        if (e.shiftKey) rot = Math.round(rot / 15) * 15;
        return { ...s, [d.id]: { ...c, rot: norm(rot) } };
      });
      return;
    }
    if (!d.moved && Math.hypot(p.x + d.dx - state[d.id].x, p.y + d.dy - state[d.id].y) < 0.8) return;
    d.moved = true;
    setState((s) => ({ ...s, [d.id]: { ...s[d.id], x: clamp(p.x + d.dx, AREA.w), y: clamp(p.y + d.dy, AREA.h) } }));
  }

  function up(e: RPointerEvent) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    drag.current = null;
    setHandleAngle(null);
    if (!d.moved) {
      const t = Date.now();
      if (lastTap.current && lastTap.current.id === d.id && t - lastTap.current.t < 400) {
        lastTap.current = null;
        rotate(d.id, 90);
      } else lastTap.current = { id: d.id, t };
      return;
    }
    lastTap.current = null;
    setState((s) => {
      const next = d.mode === 'rotate' ? { ...s, [d.id]: { ...s[d.id], rot: snapAngle(s[d.id].rot) } } : s;
      return { ...next, [d.id]: snap(next, d.id) };
    });
    setMoves((m) => m + 1);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected) return;
      const k = e.key.toLowerCase();
      if (k === 'q') rotate(selected, -90);
      else if (k === 'e') rotate(selected, 90);
      else if (k === 'escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, solved]);

  function restart() {
    setState(initialState());
    setSelected(null);
    setMoves(0);
    setHints(0);
    setSolvedAt(null);
    setShowedSolution(false);
    setStartedAt(Date.now());
  }

  function showSolution() {
    setShowedSolution(true);
    setState(solvedState());
    setSelected(null);
  }

  /**
   * Poignée de rotation de la carte sélectionnée, assez grande pour le doigt : au-dessus de la carte à l'écran,
   * ou sur le premier côté libre.
   */
  const handle = () => {
    if (!selected || solved) return null;
    const p = state[selected];
    const { w, h } = SIZE[selected];
    const t = (p.rot * Math.PI) / 180;
    const halfH = (Math.abs(w * Math.sin(t)) + Math.abs(h * Math.cos(t))) / 2;
    const halfW = (Math.abs(w * Math.cos(t)) + Math.abs(h * Math.sin(t))) / 2;
    let angle = handleAngle;
    let dist: number;
    if (angle === null) {
      // Au-dessus, sinon à droite, à gauche ou en dessous : la première place libre, dans le plateau et hors des autres cartes
      const box = (id: PieceId) => {
        const q = state[id];
        const r = (q.rot * Math.PI) / 180;
        const bw = (Math.abs(SIZE[id].w * Math.cos(r)) + Math.abs(SIZE[id].h * Math.sin(r))) / 2;
        const bh = (Math.abs(SIZE[id].w * Math.sin(r)) + Math.abs(SIZE[id].h * Math.cos(r))) / 2;
        return { x0: q.x - bw, x1: q.x + bw, y0: q.y - bh, y1: q.y + bh };
      };
      const others = (Object.keys(SIZE) as PieceId[]).filter((id) => id !== selected).map(box);
      const free = (a: number) => {
        const d = (a === -90 || a === 90 ? halfH : halfW) + handleGap + handleR;
        const cx = p.x + Math.cos((a * Math.PI) / 180) * d;
        const cy = p.y + Math.sin((a * Math.PI) / 180) * d;
        const R = handleR;
        if (cx - R < 0 || cx + R > AREA.w || cy - R < 0 || cy + R > AREA.h) return null;
        if (others.some((b) => cx + R > b.x0 && cx - R < b.x1 && cy + R > b.y0 && cy - R < b.y1)) return null;
        return d;
      };
      angle = -90;
      dist = halfH + handleGap + handleR;
      for (const a of [-90, 0, 180, 90]) {
        const d = free(a);
        if (d !== null) {
          angle = a;
          dist = d;
          break;
        }
      }
    } else {
      dist = Math.max(halfW, halfH) + handleGap + handleR;
    }
    const u = { x: Math.cos((angle * Math.PI) / 180), y: Math.sin((angle * Math.PI) / 180) };
    const hx = p.x + u.x * dist;
    const hy = p.y + u.y * dist;
    const from = dist - handleGap - handleR;
    return (
      <g className="mule-handle-layer">
        <line className="mule-handle-line" x1={p.x + u.x * from} y1={p.y + u.y * from} x2={hx - u.x * handleR} y2={hy - u.y * handleR} />
        <g transform={`translate(${hx} ${hy})`}>
          <circle className="mule-handle" r={handleR} />
          <path className="mule-handle-icon" transform={`scale(${handleR / 10})`} d="M5.2 -3 A 6 6 0 1 0 6 1.6 M5.2 -3 L 5.6 -7.2 M5.2 -3 L 1 -3.4" />
          <circle className="mule-handle-hit" data-handle={selected} r={handleHit} onPointerDown={(e) => down(e, selected, 'rotate')}>
            <title>Faire pivoter à la main</title>
          </circle>
        </g>
      </g>
    );
  };

  const piece = (id: PieceId) => {
    const p = state[id];
    const { w, h } = SIZE[id];
    return (
      <g key={id} className="mule-piece-shadow">
        <g
          data-piece={id}
          className={`mule-piece${selected === id ? ' selected' : ''}`}
          transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) translate(${-w / 2} ${-h / 2})`}
          onPointerDown={(e) => down(e, id)}
        >
          {id === 'riders' ? <RiderStrip /> : <MuleCard id={id} />}
          {selected === id && <rect className="mule-selected" x={-0.8} y={-0.8} width={w + 1.6} height={h + 1.6} rx={2.6} />}
        </g>
      </g>
    );
  };

  return (
    <main className="page" style={{ gap: 16 }}>
      <div className="row spread">
        <Brand subtitle="Les mulets de Sam Loyd" />
        <a className="btn ghost small" href="#/">
          Tous les casse-têtes
        </a>
      </div>
      <section className="stack" style={{ gap: 6 }}>
        <h1 style={{ fontSize: 'clamp(26px, 4vw, 38px)' }}>Les mulets de Sam Loyd</h1>
        <p className="muted" style={{ margin: 0, maxWidth: 820, lineHeight: 1.5 }}>
          Un casse-tête de Sam Loyd (1858), qui a fait le tour des États-Unis. Place les deux cavaliers sur les mulets, de façon que chacun soit
          assis sur un mulet en même temps. Les cavaliers ne peuvent pas être séparés, et on ne plie ni ne découpe les cartes.
        </p>
      </section>
      <header className="topbar">
        <div className="row">
          <span>
            Coups : <strong className="mono">{moves}</strong>
          </span>
        </div>
        <span className="timer">{formatDuration((solvedAt ?? now) - startedAt)}</span>
        <SoundToggle />
      </header>
      <div style={{ position: 'relative' }}>
        {celebrating && <Confetti />}
        <div className="table-wrap mule-table">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${AREA.w} ${AREA.h}`}
            role="img"
            aria-label="Les trois cartes du casse-tête"
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerDown={() => setSelected(null)}
          >
            {order.map((id) => piece(id))}
            {piece('riders')}
            {handle()}
          </svg>
        </div>
      </div>
      {solved && (
        <section className="card stack success-card celebrate-pop" role="status">
          <h2>{showedSolution ? 'Voici la solution' : 'Bravo, les deux cavaliers sont en selle\u00a0!'}</h2>
          {!showedSolution && (
            <p style={{ margin: 0 }}>
              En <strong className="mono">{formatDuration(solvedAt! - startedAt)}</strong> et {moves} coups
              {hints > 0 ? `, avec ${hints} indice${hints > 1 ? 's' : ''}` : ''}.
            </p>
          )}
          <p style={{ margin: 0 }}>
            Le mulet de chaque carte était un leurre : sa tête et ses pattes avant sont celles d’un des vrais mulets, sa croupe et ses pattes arrière
            celles de l’autre, et son dos se cache sous la bande. Il fallait tourner les cartes d’un quart de tour, l’une d’un demi-tour par rapport à
            l’autre, les coller par leur grand côté, puis poser les cavaliers sur la jonction.
          </p>
          <div className="row">
            <button className="btn accent" type="button" onClick={restart}>
              Recommencer
            </button>
          </div>
        </section>
      )}
      <section className="card stack">
        <div className="toolbar small">
          <button className="btn soft small" type="button" disabled={!selected || solved} onClick={() => selected && rotate(selected, -90)}>
            ↺ 90°
          </button>
          <button className="btn soft small" type="button" disabled={!selected || solved} onClick={() => selected && rotate(selected, 90)}>
            ↻ 90°
          </button>
          <span className="muted">
            Glisse une carte pour la déplacer. Pour la tourner : fais tourner la poignée ronde à côté de la carte sélectionnée (près d’un angle
            droit, la carte s’aligne), ou ↺ ↻ par quart de tour (touches <span className="kbd">Q</span> <span className="kbd">E</span>), ou
            double-clique dessus.
          </span>
        </div>
        <div className="row">
          <button className="btn soft small" type="button" onClick={() => setHints((h) => Math.min(HINTS.length, h + 1))} disabled={hints >= HINTS.length || solved}>
            {hints === 0 ? 'Un indice' : 'Un autre indice'}
          </button>
          <button className="btn soft small" type="button" onClick={restart}>
            Recommencer
          </button>
{hints >= HINTS.length ? (
            <button className="btn ghost small" type="button" onClick={showSolution} disabled={solved}>
              Voir la solution
            </button>
          ) : (
            <span className="small muted">La solution se débloque après les {HINTS.length} indices.</span>
          )}
        </div>
        {hints > 0 && (
          <ol className="rules-list small">
            {HINTS.slice(0, hints).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
