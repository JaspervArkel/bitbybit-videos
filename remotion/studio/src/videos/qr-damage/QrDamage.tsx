/*
 * STORYBOARD — "A torn QR code still scans". One world: a single printed QR code card (the real level-H code for
 * https://example.com, version 3, 29x29, from qr.json) that gets torn, explained, rebuilt, covered and scanned.
 * Facts on screen (script + verified check): level H restores up to ~30% of the data (codewords), Reed-Solomon,
 * check data interleaved across the grid, a centre logo still scans, the three finder squares must survive.
 * The torn shape and logo were test-decoded (zxing-cpp + OpenCV) on this exact matrix.
 *  L0  "Rip off a corner. The QR code still scans."  Frame 0: headline "Rip off a corner. / still scans" + the card
 *        with its bottom-right corner already torn, the torn flap drifting away, scanner brackets, laser sweeping,
 *        and a green "✓ example.com" result pill. Moves from frame 0 (laser + flap).
 *  L1  "Next to your link,"  Headline out; the flap rewinds back into place (card whole). On "link" the cells that
 *        hold the link's bytes tint grey and everything else dims; pill "your link".
 *  L2  "a QR code stores extra check data,"  On "check" the check-data cells tint green, modules turn green;
 *        pill "+ check data".
 *  L3  "made with math called Reed-Solomon codes."  Chip row "link → Reed–Solomon → check data" pops word by word.
 *  L4  "That data is spread across the whole square,"  A bright sweep runs through the codewords in placement order
 *        on "spread", snaking across the whole grid.
 *  L5  "so the scanner can rebuild pieces that are missing."  On "so" the corner rips off again (flap flies away);
 *        brackets + laser on "scanner"; on "rebuild" the missing modules are redrawn in orange cell by cell;
 *        pill "rebuilding…" then "✓ example.com".
 *  L6  "At the highest setting,"  Chips L 7% / M 15% / Q 25% / H 30% pop; H lights orange on "highest".
 *  L7  "up to 30% of the data can be restored."  Bar fills to 30% on "30%" with big "30%"; turns green ✓ on "restored".
 *  L8  "That's why a logo in the middle doesn't break it."  Flap returns (whole card), logo pops in the centre on
 *        "logo"; laser on "doesn't", "✓ still scans" on "break".
 *  L9  "Just don't touch the big squares"  Logo out; cursor reaches for the top-left finder on "touch" (flash);
 *        three finders glow orange on "big squares"; pill "finder patterns".
 *  L10 "in the other three corners."  Corner tears off again on "in"; badges 1-2-3 on the finders on "three".
 *  L11 "The scanner needs them."  Brackets lock, triangle links the three finder centres on "scanner", finders turn
 *        green and "✓ scans" on "needs". IMPLICATION ending: hold on this takeaway visual.
 */
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Background, Bug, C, Cursor, FPS, IN, INOUT, Line, MONO, SANS, Scene, lerp, makeTiming, pop, ramp, shake, useT } from "../../lib/ui";
import { Captions } from "../../lib/Captions";
import words from "./words.json";
import qr from "./qr.json";

const T = makeTiming(words as Line[], 1.6);
const { W, LS, LE, END } = T;
export const QR_DAMAGE_FRAMES = T.TOTAL_FRAMES;
const A = (p: string) => staticFile(`videos/qr-damage/${p}`);

type QrData = { n: number; matrix: number[][]; cat: number[][]; cw: number[][]; finder: number[][]; torn: number[][]; logo: number[][]; tear: number[][] };
const Q = qr as unknown as QrData;
const N = Q.n; // 29
const QZ = 2; // quiet zone in modules
const M = 22; // px per module
const CARD = (N + 2 * QZ) * M; // 726
const CX = 540 - CARD / 2;
const CY = 560;
const NAVY = "#101B35";
const PAPER = "#F7F4EC";
const tearPts = Q.tear.map(([x, y]) => `${x},${y}`).join(" ");
// torn modules, ordered from the tear line outward (rebuild order)
const TORN: [number, number][] = [];
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Q.torn[y][x]) TORN.push([x, y]);
TORN.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
const tornRank = new Map(TORN.map(([x, y], i) => [y * N + x, i / TORN.length]));
const FINDERS: [number, number][] = [[3.5, 3.5], [N - 3.5, 3.5], [3.5, N - 3.5]];

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], Math.max(0, Math.min(1, k))))).join(",")})`;
};

type QrState = {
  torn: number; // 1 = corner missing from the card
  flap: { dx: number; dy: number; rot: number; op: number };
  dataK: number; // link cells highlighted
  ecK: number; // check cells highlighted
  sweep: number; // -1 off, else codeword position 0..72
  ghost: number; // rebuild progress 0..1 (orange modules in the hole), -1 = hidden
  ghostOp: number;
  logo: number;
  finderGlow: number; // orange
  finderGreen: number;
  badges: number[];
  tri: number;
};

const Modules: React.FC<{ s: QrState }> = ({ s }) => {
  const rects: React.ReactNode[] = [];
  const dataOnly = s.dataK * (1 - s.ecK);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const cat = Q.cat[y][x];
      const on = Q.matrix[y][x] === 1;
      const cwi = Q.cw[y][x];
      const near = s.sweep >= 0 && cwi >= 0 ? Math.max(0, 1 - Math.abs(cwi - s.sweep) / 4) : 0;
      // tints
      let tint: string | null = null;
      if (cat === 1 && s.dataK > 0) tint = `rgba(100,116,139,${0.3 * s.dataK})`;
      if (cat === 2 && s.ecK > 0) tint = `rgba(74,222,128,${0.32 * s.ecK + 0.4 * near})`;
      if (near > 0) tint = `rgba(251,146,60,${0.55 * near})`;
      if (tint) rects.push(<rect key={`t${x}-${y}`} x={x} y={y} width={1} height={1} fill={tint} />);
      if (!on) continue;
      let col = NAVY;
      if (cat === 2) col = mix(NAVY, "#15803D", s.ecK);
      if (near > 0) col = mix(col.startsWith("#") ? col : "#15803D", "#C2410C", near);
      if (Q.finder[y][x]) col = mix(mix(NAVY, "#EA580C", s.finderGlow), "#16A34A", s.finderGreen);
      rects.push(<rect key={`m${x}-${y}`} x={x - 0.01} y={y - 0.01} width={1.02} height={1.02} fill={col} opacity={cat === 1 ? 1 : 1 - 0.75 * dataOnly} />);
    }
  }
  return <g>{rects}</g>;
};

const QrCard: React.FC<{ s: QrState; scale?: number }> = ({ s, scale = 1 }) => {
  const vb = `${-QZ} ${-QZ} ${N + 2 * QZ} ${N + 2 * QZ}`;
  const cardRect = <rect x={-QZ} y={-QZ} width={N + 2 * QZ} height={N + 2 * QZ} rx={1.2} fill={PAPER} />;
  // centroid of the flap for its rotation
  const fx = N - 2, fy = N - 2;
  return (
    <div style={{ position: "absolute", left: CX, top: CY, width: CARD, height: CARD, scale: `${scale}` }}>
      <svg width={CARD} height={CARD} viewBox={vb} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <mask id="keep" maskUnits="userSpaceOnUse" x={-10} y={-10} width={60} height={60}>
            <rect x={-10} y={-10} width={60} height={60} fill="#fff" />
            {s.torn > 0 && <polygon points={tearPts} fill="#000" />}
          </mask>
          <clipPath id="flap"><polygon points={tearPts} /></clipPath>
        </defs>
        <g mask="url(#keep)" style={{ filter: "drop-shadow(0 0.8px 1.2px rgba(0,0,0,.5))" }}>
          {cardRect}
          <Modules s={s} />
        </g>
        {/* the hole: orange dashed outline + rebuilt modules */}
        {s.torn > 0 && s.ghostOp > 0 && (
          <g opacity={s.ghostOp}>
            <polygon points={tearPts} fill="rgba(251,146,60,.08)" stroke={C.orange} strokeWidth={0.18} strokeDasharray="0.6 0.4" />
            {TORN.map(([x, y]) => {
              const r = tornRank.get(y * N + x)!;
              if (Q.matrix[y][x] !== 1 || s.ghost < r) return null;
              const k = Math.min(1, (s.ghost - r) * 12);
              return <rect key={`g${x}-${y}`} x={x + 0.5 - 0.45 * k} y={y + 0.5 - 0.45 * k} width={0.9 * k} height={0.9 * k} rx={0.12} fill={C.orange} />;
            })}
          </g>
        )}
        {/* torn flap */}
        {s.torn > 0 && s.flap.op > 0 && (
          <g opacity={s.flap.op} transform={`translate(${s.flap.dx} ${s.flap.dy}) rotate(${s.flap.rot} ${fx} ${fy})`}>
            <g clipPath="url(#flap)" style={{ filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,.6))" }}>
              {cardRect}
              <Modules s={{ ...s, finderGlow: 0, finderGreen: 0 }} />
            </g>
          </g>
        )}
        {/* logo */}
        {s.logo > 0 && (
          <g style={{ transformOrigin: `${N / 2}px ${N / 2}px`, scale: `${lerp(0.3, 1, s.logo)}` }} opacity={Math.min(1, s.logo * 1.5)}>
            <rect x={11} y={11} width={7} height={7} rx={1} fill={PAPER} />
            <rect x={11.6} y={11.6} width={5.8} height={5.8} rx={1.3} fill={C.green} />
            <text x={14.5} y={15.75} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={3.2} fill={NAVY}>bb</text>
          </g>
        )}
        {/* triangle between the finder centres */}
        {s.tri > 0 && (
          <polygon points={FINDERS.map((p) => p.join(",")).join(" ")} fill="rgba(74,222,128,.10)" stroke={C.green} strokeWidth={0.4} strokeLinejoin="round"
            strokeDasharray={80} strokeDashoffset={80 * (1 - s.tri)} style={{ filter: `drop-shadow(0 0 0.6px ${C.green})` }} />
        )}
        {/* finder outlines + badges */}
        {FINDERS.map(([fx2, fy2], i) => (
          <g key={i}>
            {s.finderGlow > 0 && <rect x={fx2 - 4.1} y={fy2 - 4.1} width={8.2} height={8.2} rx={0.8} fill="none" stroke={mix("#FB923C", "#4ADE80", s.finderGreen)} strokeWidth={0.35} opacity={s.finderGlow} style={{ filter: `drop-shadow(0 0 0.8px ${C.orange})` }} />}
            {s.badges[i] > 0 && (
              <g style={{ transformOrigin: `${fx2}px ${fy2}px`, scale: `${lerp(0.2, 1, s.badges[i])}` }} opacity={Math.min(1, s.badges[i] * 1.5)}>
                <circle cx={fx2} cy={fy2} r={2.1} fill={mix("#FB923C", "#4ADE80", s.finderGreen)} stroke={PAPER} strokeWidth={0.3} />
                <text x={fx2} y={fy2 + 1.05} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={2.9} fill={NAVY}>{i + 1}</text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

/** phone-camera brackets + laser around the card */
const Scanner: React.FC<{ k: number; laser: number; lock?: number }> = ({ k, laser, lock = 0 }) => {
  const t = useT();
  if (k <= 0.001) return null;
  const pad = lerp(60, 26, lock) + (1 - k) * 60;
  const L = 110;
  const x0 = CX - pad, y0 = CY - pad, x1 = CX + CARD + pad, y1 = CY + CARD + pad;
  const corner = (x: number, y: number, sx: number, sy: number, i: number) => (
    <path key={i} d={`M${x} ${y + sy * L} L${x} ${y} L${x + sx * L} ${y}`} fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
  );
  const ly = CY + 20 + (0.5 - 0.5 * Math.cos(t * 3.4)) * (CARD - 40);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: k, filter: `drop-shadow(0 0 12px ${C.green})` }}>
        {corner(x0, y0, 1, 1, 0)}{corner(x1, y0, -1, 1, 1)}{corner(x0, y1, 1, -1, 2)}{corner(x1, y1, -1, -1, 3)}
      </svg>
      {laser > 0 && (
        <div style={{ position: "absolute", left: CX - 30, width: CARD + 60, top: ly - 3, height: 6, borderRadius: 3, background: C.green, opacity: laser * k, boxShadow: `0 0 24px 6px rgba(74,222,128,.55)` }} />
      )}
    </>
  );
};

const Pill: React.FC<{ k: number; text: React.ReactNode; color?: string; size?: number; y?: number; fill?: boolean }> = ({ k, text, color = C.green, size = 46, y = 452, fill }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 1.5) }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color: fill ? C.navy : color, padding: `${size * 0.16}px ${size * 0.42}px`, borderRadius: size * 0.34, border: `4px solid ${color}`, background: fill ? color : "rgba(10,18,38,.92)", boxShadow: `0 0 40px ${color}55`, scale: `${lerp(0.4, 1, k)}`, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );

const Row: React.FC<{ y?: number; children: React.ReactNode; gap?: number }> = ({ y = 452, children, gap = 18 }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap }}>{children}</div>
);
const Chip: React.FC<{ k: number; text: string; color?: string; size?: number; fill?: boolean }> = ({ k, text, color = C.white, size = 40, fill }) => (
  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color: fill ? C.navy : color, padding: `${size * 0.16}px ${size * 0.38}px`, borderRadius: size * 0.34, border: `4px solid ${color === C.white ? "rgba(245,241,232,.45)" : color}`, background: fill ? color : "rgba(10,18,38,.92)", boxShadow: fill ? `0 0 40px ${color}88` : undefined, opacity: Math.min(1, k * 1.5), scale: `${lerp(0.4, 1, k)}`, whiteSpace: "nowrap" }}>{text}</div>
);
const Arrow: React.FC<{ k: number }> = ({ k }) => <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: C.dim, opacity: k }}>→</div>;

// ---------- top band (labels per line) ----------
const Hook: React.FC = () => {
  const t = useT();
  const out = 1 - ramp(t, W(1, 0) - 0.15, 0.3);
  const res = pop(t, 0, 12) * out;
  return (
    <>
      <div style={{ position: "absolute", top: 176, left: 0, right: 0, textAlign: "center", opacity: out, translate: `0px ${(1 - out) * -40}px` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, lineHeight: 1.05, color: C.white, letterSpacing: -1 }}>Rip off a corner.</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 124, lineHeight: 1.12, color: C.orange, textShadow: "0 0 50px rgba(251,146,60,.55)" }}>still scans</div>
      </div>
      {t < W(1, 0) + 0.2 && (
        <div style={{ position: "absolute", top: 1340, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, res * 1.5 + (t < 0.05 ? 1 : 0)) }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: C.navy, background: C.green, padding: "8px 28px", borderRadius: 16, boxShadow: "0 0 50px rgba(74,222,128,.55)" }}>✓ example.com</div>
        </div>
      )}
    </>
  );
};

const Labels: React.FC = () => {
  const t = useT();
  const kL = pop(t, W(1, 3), 12), kC = pop(t, W(2, 5), 12);
  const rs = [pop(t, W(3, 2), 13), pop(t, W(3, 4), 12), pop(t, W(3, 5), 12)];
  const reb = ramp(t, W(5, 4), 0.2), done = pop(t, W(5, 8) + 0.1, 11);
  const lv = [0, 1, 2, 3].map((i) => pop(t, LS(6) + 0.08 + i * 0.12, 13));
  const hi = ramp(t, W(6, 2), 0.2);
  const fill = ramp(t, W(7, 2) - 0.1, 0.7, INOUT);
  const rest = ramp(t, W(7, 8), 0.25);
  const big = pop(t, W(7, 2), 10);
  return (
    <>
      <Scene a={LS(1)} b={LS(3)}>
        <Row><Chip k={kL} text="your link" color={C.white} size={42} /><Chip k={kC} text="+ check data" color={C.green} size={42} /></Row>
      </Scene>
      <Scene a={LS(3)} b={LS(4) + 0.3}>
        <Row gap={12}>
          <Chip k={rs[0]} text="link" size={38} /><Arrow k={rs[1]} />
          <Chip k={rs[1]} text="Reed–Solomon" color={C.green} size={38} fill /><Arrow k={rs[2]} />
          <Chip k={rs[2]} text="check data" color={C.green} size={38} />
        </Row>
      </Scene>
      <Scene a={LS(5)} b={LS(6)}>
        <Pill k={reb * (1 - done)} text="rebuilding…" color={C.orange} />
        <Pill k={done} text="✓ example.com" color={C.green} fill />
      </Scene>
      <Scene a={LS(6)} b={LS(7)}>
        <Row gap={16}>
          {["L 7%", "M 15%", "Q 25%", "H 30%"].map((s, i) => (
            <Chip key={s} k={lv[i]} text={s} size={40} color={i === 3 ? (hi > 0.5 ? C.orange : C.white) : C.white} fill={i === 3 && hi > 0.5} />
          ))}
        </Row>
      </Scene>
      <Scene a={LS(7)} b={LS(8)}>
        <Row gap={26} y={440}>
          <div style={{ width: 560, height: 56, borderRadius: 28, border: `4px solid ${C.line}`, background: "rgba(10,18,38,.9)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${30 * fill}%`, background: mix("#FB923C", "#4ADE80", rest), boxShadow: "0 0 30px rgba(251,146,60,.6)" }} />
            <div style={{ position: "absolute", left: "30%", top: -4, bottom: -4, width: 4, background: C.white, opacity: 0.6 }} />
            <div style={{ position: "absolute", right: 22, top: 6, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.dim }}>data</div>
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: mix("#FB923C", "#4ADE80", rest), scale: `${lerp(0.4, 1, big)}`, opacity: Math.min(1, big * 1.5), textShadow: "0 0 40px rgba(251,146,60,.5)", width: 230 }}>
            30%
          </div>
        </Row>
      </Scene>
      <Scene a={LS(8)} b={LS(9)}>
        <Pill k={pop(t, W(8, 8), 11)} text="✓ still scans" color={C.green} fill />
      </Scene>
      <Scene a={LS(9)} b={LS(11)}>
        <Pill k={pop(t, W(9, 4), 11)} text="finder patterns" color={C.orange} />
      </Scene>
      <Scene a={LS(11)} b={END + 1} exit={false}>
        <Pill k={pop(t, W(11, 2), 10)} text="✓ scans" color={C.green} fill size={52} />
      </Scene>
    </>
  );
};

// ---------- the QR world state over time ----------
const useQrState = (t: number): QrState => {
  // tear #1 (hook): flap drifting, then rewinds into place at the start of L1
  const back1 = ramp(t, W(1, 0) - 0.1, 0.45, INOUT);
  const tear2 = W(5, 0), heal2 = LS(8) - 0.1, tear3 = LS(10);
  const flapOut = (k: number) => ({ dx: lerp(0, 4.2, k), dy: lerp(0, 6.5, k), rot: lerp(0, 24, k), op: 1 - ramp(k, 0.75, 0.25) });
  let torn = 0;
  let flap = { dx: 0, dy: 0, rot: 0, op: 0 };
  if (t < W(1, 0) + 0.35) {
    const drift = lerp(0.4, 0.62, ramp(t, 0, W(1, 0), (x) => x)) * (1 - back1);
    torn = 1;
    flap = { dx: lerp(0, 4.2, drift), dy: lerp(0, 6.5, drift), rot: lerp(0, 24, drift), op: 1 };
  } else if (t >= tear2 && t < heal2 + 0.45) {
    torn = 1;
    const k = ramp(t, tear2, 0.7, IN) * (1 - ramp(t, heal2, 0.45, INOUT));
    flap = flapOut(k);
    if (t >= heal2) flap.op = 1;
  } else if (t >= tear3) {
    torn = 1;
    flap = flapOut(ramp(t, tear3, 0.7, IN));
  }
  const ghostOp = t >= tear2 && t < heal2 ? ramp(t, tear2 + 0.15, 0.25) * (1 - ramp(t, heal2 - 0.2, 0.2)) : t >= tear3 ? ramp(t, tear3 + 0.2, 0.25) * 0.8 : 0;
  const ghost = t >= tear3 ? 0 : ramp(t, W(5, 4), LE(5) - W(5, 4) + 0.1, (x) => x);
  const hlOut = 1 - ramp(t, LS(5) - 0.2, 0.4);
  return {
    torn, flap,
    dataK: ramp(t, W(1, 3), 0.3) * hlOut,
    ecK: ramp(t, W(2, 5), 0.3) * hlOut,
    sweep: t >= W(4, 3) && t < LE(4) + 0.3 ? ramp(t, W(4, 3), LE(4) - W(4, 3) + 0.2, (x) => x) * 74 - 2 : -1,
    ghost, ghostOp,
    logo: pop(t, W(8, 3), 11) * (1 - ramp(t, LS(9) - 0.1, 0.3)),
    finderGlow: ramp(t, W(9, 4), 0.25) * (0.75 + 0.25 * Math.sin(t * 9)) + (t > W(9, 2) && t < W(9, 4) ? 0.6 * (1 - ramp(t, W(9, 2) + 0.2, 0.3)) : 0),
    finderGreen: ramp(t, W(11, 2), 0.35),
    badges: [0, 1, 2].map((i) => pop(t, W(10, 3) + i * 0.12, 12)),
    tri: ramp(t, W(11, 1), 0.6, INOUT),
  };
};

const World: React.FC = () => {
  const t = useT();
  const s = useQrState(t);
  const scanK = Math.max(
    1 - ramp(t, W(1, 0) - 0.1, 0.3),
    t > W(5, 1) && t < LS(6) ? ramp(t, W(5, 2) - 0.15, 0.25) * (1 - ramp(t, LS(6) - 0.2, 0.3)) : 0,
    t > W(8, 6) && t < LS(9) ? ramp(t, W(8, 7) - 0.2, 0.25) * (1 - ramp(t, LS(9) - 0.2, 0.3)) : 0,
    ramp(t, W(11, 1) - 0.15, 0.3),
  );
  const lock = ramp(t, W(11, 1), 0.5, INOUT);
  const sh = shake(t, W(5, 0), 10, 0.4) + shake(t, LS(10), 8, 0.35);
  const breathe = 1 + 0.012 * Math.sin(t * 1.3);
  // cursor reaching for the top-left finder on "touch"
  const cIn = ramp(t, W(9, 0), W(9, 2) - W(9, 0), INOUT), cOut = ramp(t, W(9, 3), 0.35, IN);
  const cx = lerp(620, CX + 60, cIn) + cOut * 220, cy = lerp(1150, CY + 90, cIn) + cOut * 260;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, translate: `${sh}px 0px`, scale: `${breathe}` }}>
        <QrCard s={s} />
      </div>
      <Scanner k={scanK} laser={1} lock={lock} />
      {t > W(9, 0) - 0.1 && t < W(9, 4) + 0.3 && <Cursor x={cx} y={cy} down={t > W(9, 2) && t < W(9, 2) + 0.15 ? 1 : 0} opacity={ramp(t, W(9, 0) - 0.1, 0.2) * (1 - cOut)} />}
    </>
  );
};

// ---------- sound cues ----------
const SFX: [number, string, number][] = [
  [0, "impact", 0.5], [0.05, "zap", 0.35],
  [W(1, 0) - 0.1, "rewind", 0.6], [W(1, 3), "pop", 0.7],
  [W(2, 3), "tick", 0.5], [W(2, 5), "pop", 0.8],
  [W(3, 2), "pop", 0.6], [W(3, 4), "zap", 0.6], [W(3, 5), "pop", 0.7],
  [W(4, 1), "tick", 0.5],
  ...[...Array(12)].map((_, i) => [W(4, 3) + i * ((LE(4) - W(4, 3)) / 12), "tick", 0.55] as [number, string, number]),
  [W(5, 0), "stamp", 0.8], [W(5, 0), "whoosh", 0.6], [W(5, 2), "zap", 0.45],
  ...[...Array(8)].map((_, i) => [W(5, 4) + i * ((LE(5) - W(5, 4)) / 8), "key", 0.6] as [number, string, number]),
  [W(5, 8) + 0.1, "chime", 0.8],
  [LS(6) + 0.08, "click", 0.6], [LS(6) + 0.2, "click", 0.6], [LS(6) + 0.32, "click", 0.6], [LS(6) + 0.44, "click", 0.6], [W(6, 2), "pop", 0.8],
  [W(7, 2) - 0.25, "riser", 0.4], [W(7, 2), "impact", 0.7], [W(7, 8), "chime", 0.6],
  [LS(8) - 0.1, "rewind", 0.5], [W(8, 3), "pop", 0.8], [W(8, 7) - 0.2, "zap", 0.4], [W(8, 8), "chime", 0.7],
  [LS(9) - 0.1, "whoosh", 0.4], [W(9, 2), "error", 0.35], [W(9, 4), "impact", 0.6],
  [LS(10), "stamp", 0.6], [LS(10), "whoosh", 0.5], [W(10, 3), "pop", 0.6], [W(10, 3) + 0.12, "pop", 0.6], [W(10, 3) + 0.24, "pop", 0.6],
  [W(11, 1), "zap", 0.5], [W(11, 2), "chime", 0.9],
];

export const QrDamage: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy }}>
      <Background retro={0.25 * ramp(t, LS(1), 0.6)} />
      <World />
      <Hook />
      <Labels />
      <Captions lines={T.LINES} skip={[0]} />
      <Bug />
      <Audio src={A("narration.wav")} />
      <Audio src={A("music.wav")} volume={(f) => interpolate(f, [0, 10, T.TOTAL_FRAMES - 25, T.TOTAL_FRAMES], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {SFX.map(([s, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s * FPS))} durationInFrames={Math.round(1.6 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol * 0.55} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
