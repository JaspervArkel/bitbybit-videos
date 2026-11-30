/*
 * STORYBOARD — "The minute that had 61 seconds". One world: a clock that gets an extra second, and what it did.
 * Facts on screen (all from the approved script + sources): 30 June 2012, 23:59:59 -> 23:59:60 (UTC), leap second,
 * Earth's spin drifts against atomic time, Linux bug -> servers at 100% CPU, Reddit / LinkedIn / airline booking down,
 * Google smears the second over hours (clock never shows :60), vote to scrap leap seconds by 2035.
 *  L0  "This minute had 61 seconds."   Frame 0: headline "This minute had / 61 / seconds" + a dial with 61 ticks
 *        (the extra one orange) + seconds counter. Hand sweeps from :58 at frame 0, counter flips to 59 at ~0.47 s and
 *        lands on the orange 60th tick on "61" (flash).
 *  L1  "On June 30, 2012,"             New scene: date chip "30 JUNE 2012" pops on "June", year on "2012".
 *  L2  "official clocks went from 23:59:59"  Big digital clock (UTC) slides in on "official"; seconds tick 57->58
 *        on "went", 59 on "23:59:59"; a ghost "next: 00:00:00?" appears after.
 *  L3  "to 23:59:60."                  Seconds flip to orange "60" with a shake; ghost struck through.
 *  L4  "A leap second,"                New scene: "+1 leap second" chip pops on "leap"; globe spins in.
 *  L5  "added because Earth's spin doesn't keep perfect time."  Two tracks: atomic clock runner (green) and Earth
 *        runner (globe); on "spin" the globe glows; on "doesn't" the Earth runner wobbles and lags; on "time" the gap
 *        is marked and a "+1 s" block drops into the atomic track to wait for Earth.
 *  L6  "Lots of software assumed a minute"   New scene: software window with rule "sec: 0 … 59" (green ✓ on "assumed").
 *  L7  "can't have 61 seconds."        An orange "60" flies in on "61" and slams the window: it turns orange + "ERROR".
 *  L8  "A Linux bug left servers spinning at full power,"  New scene: server rack (3 units, CPU meters). Bug lands on
 *        "Linux"; fans spin and meters climb on "spinning", hit 100% orange on "full power" (heat glow).
 *  L9  "and Reddit, LinkedIn and an airline booking system went down."  Site cards pop on their names; all
 *        tilt orange with a "DOWN" stamp on "down".
 *  L10 "Google now smears the extra second across many hours,"  New scene: offset graph. Orange 1 s step at midnight;
 *        on "smears" a green ramp replaces it; on "many hours" a bracket spans the ramp.
 *  L11 "so its clocks never show sixty."  Smeared digital clock 23:59:59 -> 00:00:00 on "never"; ":60" chip crossed
 *        out on "sixty".
 *  L12 "And timekeepers have voted to scrap leap seconds by 2035."  New scene: ballot box, YES cards drop on "voted";
 *        "+1 s" chip stamped "SCRAP" on "scrap"; timeline marker "2035" on "2035".
 *  LOOP ending (E8): 0.5 s after the last word the scene crossfades back to the exact frame-0 composition (headline,
 *        dial at :58, frozen background) and holds it ~0.5 s, so the replay continues seamlessly.
 */
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Background, Bug, C, FPS, INOUT, Line, MONO, SANS, Scene, lerp, makeTiming, pop, ramp, shake, useT } from "../../lib/ui";
import { Captions } from "../../lib/Captions";
import words from "./words.json";

const T = makeTiming(words as Line[], 1.2);
const { W, WE, LS, LE, END } = T;
export const LEAP_SECOND_FRAMES = T.TOTAL_FRAMES;
const A = (p: string) => staticFile(`videos/leap-second/${p}`);
const RET = LE(12) + 0.5; // loop return

const Tag: React.FC<{ k: number; text: React.ReactNode; color?: string; size?: number; x?: number; y: number; w?: number; fill?: boolean }> = ({ k, text, color = C.green, size = 54, x = 0, y, w = 1080, fill }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", top: y, left: x, width: w, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 1.5) }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color: fill ? C.navy : color, padding: `${size * 0.16}px ${size * 0.42}px`, borderRadius: size * 0.34, border: `4px solid ${color}`, background: fill ? color : "rgba(10,18,38,.92)", boxShadow: `0 0 40px ${color}55`, scale: `${lerp(0.4, 1, k)}`, whiteSpace: "nowrap", letterSpacing: 1 }}>{text}</div>
    </div>
  );

// ---------- the 61-tick dial (hook + loop) ----------
const N = 61;
const Dial: React.FC<{ x: number; y: number; size: number; sec: number; flash: number }> = ({ x, y, size, sec, flash }) => {
  const R = 170;
  const ang = (sec * 360) / N;
  const circ = 2 * Math.PI * (R + 22);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: "drop-shadow(0 20px 40px rgba(0,0,0,.55))" }} width={size} height={size} viewBox="0 0 400 400">
      <circle cx={200} cy={200} r={198} fill="#1C2A4D" stroke="rgba(245,241,232,.4)" strokeWidth={5} />
      <circle cx={200} cy={200} r={R + 6} fill="#0A1226" />
      <circle cx={200} cy={200} r={R + 22} fill="none" stroke={C.green} strokeWidth={8} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - Math.min(1, sec / (N - 1)))} transform="rotate(-90 200 200)" opacity={0.75} />
      {[...Array(N)].map((_, i) => {
        const a = ((i * 360) / N) * (Math.PI / 180);
        const extra = i === N - 1;
        const big = i % 5 === 0 || extra;
        const r0 = extra ? R - 44 : big ? R - 24 : R - 12;
        return <line key={i} x1={200 + Math.sin(a) * r0} y1={200 - Math.cos(a) * r0} x2={200 + Math.sin(a) * (R - 2)} y2={200 - Math.cos(a) * (R - 2)} stroke={extra ? C.orange : big ? C.white : "rgba(245,241,232,.35)"} strokeWidth={extra ? 9 + flash * 4 : big ? 6 : 3} strokeLinecap="round" style={extra ? { filter: `drop-shadow(0 0 ${8 + 20 * flash}px ${C.orange})` } : undefined} />;
      })}
      <g transform={`rotate(${ang} 200 200)`}>
        <line x1={200} y1={232} x2={200} y2={46} stroke={sec >= 60 ? C.orange : C.green} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 ${6 + flash * 14}px ${sec >= 60 ? C.orange : C.green})` }} />
      </g>
      <circle cx={200} cy={200} r={14} fill={sec >= 60 ? C.orange : C.green} />
    </svg>
  );
};

/** Frame-0 composition. lt = local time (0 = first frame). Used for the hook and frozen at lt=0 for the loop. */
const HookView: React.FC<{ lt: number }> = ({ lt }) => {
  const hit = W(0, 3);
  const sec = lt < hit ? lerp(58, 60, lt / hit) : 60;
  const flash = lt < hit ? 0 : 1 - ramp(lt, hit + 0.15, 0.7);
  const p = pop(lt, hit, 9);
  const big = 1 + 0.08 * Math.sin(Math.min(1, p) * Math.PI);
  const shown = Math.floor(sec + 1e-6);
  return (
    <>
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: C.white, letterSpacing: -1 }}>This minute had</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 210, lineHeight: 1.02, color: C.orange, textShadow: "0 0 50px rgba(251,146,60,.55)", scale: `${big}` }}>61</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1.0, color: C.white, letterSpacing: -1 }}>seconds</div>
      </div>
      <Dial x={300} y={640} size={480} sec={sec} flash={flash} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 14 }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: C.dim }}>second</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: shown >= 60 ? C.orange : C.green, textShadow: `0 0 40px ${shown >= 60 ? "rgba(251,146,60,.5)" : "rgba(74,222,128,.45)"}`, minWidth: 160, textAlign: "center", scale: `${shown >= 60 ? big : 1}` }}>{shown}</div>
      </div>
    </>
  );
};

const Hook: React.FC = () => {
  const t = useT();
  return (
    <Scene a={0} b={LS(1)} enter={false}>
      <HookView lt={t} />
    </Scene>
  );
};

// ---------- scene 2: the official clock ----------
const Digit: React.FC<{ v: string; color: string; at: number; size: number }> = ({ v, color, at, size }) => {
  const t = useT();
  const k = pop(t, at, 12);
  return <span style={{ display: "inline-block", color, translate: `0px ${(1 - Math.min(1, k)) * -size * 0.35}px`, opacity: Math.min(1, 0.3 + k) }}>{v}</span>;
};
const Clock: React.FC = () => {
  const t = useT();
  const a = LS(1), b = LS(4);
  const date = pop(t, W(1, 1), 11);
  const year = pop(t, W(1, 2), 10);
  const clk = pop(t, LS(1) + 0.15, 12);
  const lit = lerp(0.35, 1, ramp(t, W(2, 0), 0.3));
  const s58 = W(2, 2), s59 = W(2, 4), s60 = W(3, 1);
  const sec = t >= s60 ? 60 : t >= s59 ? 59 : t >= s58 ? 58 : 57;
  const secAt = t >= s60 ? s60 : t >= s59 ? s59 : t >= s58 ? s58 : W(2, 0);
  const ghost = ramp(t, s59 + 0.8, 0.35);
  const strike = ramp(t, s60 + 0.1, 0.3);
  const orange = sec === 60;
  const sh = shake(t, s60, 18, 0.5);
  const tickRow = (n: number) => [...Array(61)].map((_, i) => (
    <div key={i} style={{ width: 10, height: i === 60 ? 46 : i % 5 === 0 ? 34 : 22, borderRadius: 4, background: i === 60 ? (n >= 60 ? C.orange : "rgba(251,146,60,.25)") : i <= n ? C.green : "rgba(245,241,232,.18)", boxShadow: i === 60 && n >= 60 ? `0 0 20px ${C.orange}` : undefined }} />
  ));
  return (
    <Scene a={a} b={b}>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, alignItems: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: C.navy, background: C.green, padding: "10px 30px", borderRadius: 22, opacity: Math.min(1, date * 1.5), scale: `${lerp(0.4, 1, date)}`, boxShadow: "0 0 50px rgba(74,222,128,.35)" }}>30 JUNE</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: C.green, border: `4px solid ${C.green}`, padding: "6px 26px", borderRadius: 22, background: "rgba(10,18,38,.9)", opacity: Math.min(1, year * 1.5), scale: `${lerp(0.4, 1, year)}` }}>2012</div>
      </div>
      {/* digital clock */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 470, height: 380, borderRadius: 40, background: "rgba(13,22,48,.96)", border: `5px solid ${orange ? C.orange : "rgba(245,241,232,.25)"}`, boxShadow: orange ? "0 0 70px rgba(251,146,60,.45)" : "0 20px 50px rgba(0,0,0,.5)", opacity: Math.min(1, clk * 1.5) * lit, scale: `${lerp(0.7, 1, clk) * lerp(0.94, 1, lit)}`, translate: `${sh}px 0px` }}>
        <div style={{ position: "absolute", left: 34, top: 22, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.dim }}>official time · UTC</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 92, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 176, color: C.white, letterSpacing: -4, fontVariantNumeric: "tabular-nums" }}>
          23:59:<Digit key={sec} v={String(sec)} color={orange ? C.orange : C.green} at={secAt} size={176} />
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>{tickRow(sec)}</div>
      </div>
      {/* expected next second */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center", opacity: ghost }}>
        <div style={{ position: "relative", fontFamily: MONO, fontWeight: 800, fontSize: 78, color: C.dim, padding: "10px 34px", borderRadius: 24, border: "4px dashed rgba(245,241,232,.35)" }}>
          next: 00:00:00?
          <div style={{ position: "absolute", left: 20, top: "50%", height: 10, width: `${strike * 94}%`, background: C.orange, borderRadius: 5, boxShadow: `0 0 20px ${C.orange}` }} />
        </div>
      </div>
      <Tag k={pop(t, s60 + 0.15, 10)} text="+1 second" color={C.orange} y={1110} size={60} fill />
    </Scene>
  );
};

// ---------- scene 3: why — Earth's spin ----------
const Globe: React.FC<{ x: number; y: number; r: number; rot: number; glow: number }> = ({ x, y, r, rot, glow }) => {
  const mer = [...Array(8)].map((_, i) => rot + (i * Math.PI) / 4);
  return (
    <svg style={{ position: "absolute", left: x - r - 10, top: y - r - 10, overflow: "visible", filter: `drop-shadow(0 0 ${10 + 40 * glow}px rgba(74,222,128,${0.3 + 0.5 * glow}))` }} width={2 * r + 20} height={2 * r + 20} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`}>
      <circle cx={0} cy={0} r={r} fill="#12305A" stroke={C.green} strokeWidth={5} />
      {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => <ellipse key={k} cx={0} cy={k * r} rx={Math.sqrt(1 - k * k) * r} ry={r * 0.1 * Math.sqrt(1 - k * k)} fill="none" stroke="rgba(74,222,128,.35)" strokeWidth={3} />)}
      {mer.map((l, i) => {
        const s = Math.sin(l), c = Math.cos(l);
        if (c <= 0) return null;
        return <path key={i} d={`M0 ${-r} A ${Math.abs(s) * r + 0.01} ${r} 0 0 ${s > 0 ? 1 : 0} 0 ${r}`} fill="none" stroke="rgba(74,222,128,.55)" strokeWidth={3} />;
      })}
      {/* a landmass that rotates with the globe */}
      {(() => {
        const l = rot * 1 + 0.4;
        const c = Math.cos(l);
        if (c <= 0.05) return null;
        return <ellipse cx={Math.sin(l) * r * 0.6} cy={-r * 0.15} rx={r * 0.28 * c} ry={r * 0.34} fill="rgba(74,222,128,.45)" />;
      })()}
    </svg>
  );
};
const Spin: React.FC = () => {
  const t = useT();
  const a = LS(4), b = LS(6);
  const chip = pop(t, W(4, 1), 10);
  const gIn = pop(t, LS(4) + 0.1, 12);
  const glow = ramp(t, W(5, 2), 0.25) * (1 - ramp(t, W(5, 4), 0.4) * 0.5);
  const rot = t * (1.4 + glow * 2);
  const tracks = ramp(t, W(5, 0), 0.4);
  // runners: atomic moves steady, Earth lags + wobbles from "doesn't"
  const run = ramp(t, W(5, 0), LE(5) - W(5, 0) + 0.3, INOUT);
  const lag = ramp(t, W(5, 4), 0.9) * 120;
  const wob = Math.sin(t * 9) * 14 * ramp(t, W(5, 4), 0.3) * (1 - ramp(t, W(5, 7), 0.4));
  const x0 = 170, x1 = 820;
  const ax = lerp(x0, x1, run);
  const ex = lerp(x0, x1, run) - lag + wob;
  const gap = ramp(t, W(5, 7), 0.3);
  const plug = pop(t, W(5, 7) + 0.25, 10);
  return (
    <Scene a={a} b={b}>
      <Tag k={chip} text="+1 leap second" color={C.orange} y={190} size={64} fill />
      <div style={{ opacity: Math.min(1, gIn * 1.5), scale: `${lerp(0.6, 1, gIn)}`, transformOrigin: "540px 620px" }}>
        <Globe x={540} y={620} r={190} rot={rot} glow={glow} />
      </div>
      <Tag k={ramp(t, W(5, 2), 0.3)} text="Earth's spin" y={830} size={44} />
      {/* tracks */}
      <div style={{ position: "absolute", inset: 0, opacity: tracks }}>
        {[0, 1].map((i) => (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x0 - 20, width: x1 - x0 + 80, top: i ? 1200 : 1010, height: 14, borderRadius: 7, background: "rgba(245,241,232,.15)" }} />
            <div style={{ position: "absolute", left: 60, top: (i ? 1200 : 1010) - 62, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: i ? C.white : C.green }}>{i ? "Earth" : "atomic clocks"}</div>
          </React.Fragment>
        ))}
        {/* atomic runner */}
        <div style={{ position: "absolute", left: ax - 34, top: 1010 - 27, width: 68, height: 68, borderRadius: 34, background: C.green, boxShadow: `0 0 30px ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.navy }}>⏱</div>
        {/* earth runner */}
        <div style={{ position: "absolute", left: ex - 36, top: 1200 - 29, width: 72, height: 72 }}>
          <Globe x={36} y={36} r={32} rot={rot} glow={0} />
        </div>
        {/* gap */}
        {gap > 0 && (
          <div style={{ position: "absolute", left: ex + 40, width: Math.max(0, ax - ex - 40), top: 1080, height: 60, borderLeft: `4px solid ${C.orange}`, borderRight: `4px solid ${C.orange}`, opacity: gap, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.orange }}>drift</div>
          </div>
        )}
        {plug > 0 && (
          <div style={{ position: "absolute", left: ax + 44, top: 1010 - 34, opacity: Math.min(1, plug * 1.5), scale: `${lerp(0.4, 1, plug)}` }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: C.navy, background: C.orange, padding: "2px 18px", borderRadius: 14, boxShadow: `0 0 30px ${C.orange}` }}>+1 s</div>
          </div>
        )}
      </div>
    </Scene>
  );
};

// ---------- scene 4: the software assumption ----------
const Software: React.FC = () => {
  const t = useT();
  const a = LS(6), b = LS(8);
  const win = pop(t, LS(6) + 0.05, 12);
  const check = pop(t, W(6, 3), 10);
  const fly = ramp(t, W(7, 1) - 0.15, W(7, 2) - W(7, 1) + 0.25, INOUT);
  const hit = t >= W(7, 2) + 0.1;
  const err = pop(t, W(7, 2) + 0.1, 9);
  const sh = shake(t, W(7, 2) + 0.1, 22, 0.5);
  const col = hit ? C.orange : C.green;
  return (
    <Scene a={a} b={b}>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.white, opacity: Math.min(1, win * 1.5) }}>
        What software <span style={{ color: C.green }}>assumed</span>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 470, height: 560, borderRadius: 36, background: "rgba(13,22,48,.97)", border: `5px solid ${col}`, boxShadow: `0 0 ${hit ? 80 : 30}px ${col}55`, opacity: Math.min(1, win * 1.5), scale: `${lerp(0.7, 1, win)}`, translate: `${sh}px 0px`, overflow: "hidden" }}>
        <div style={{ height: 70, background: "rgba(245,241,232,.08)", display: "flex", alignItems: "center", gap: 16, paddingLeft: 28 }}>
          {[C.orange, "#FBBF24", C.green].map((c) => <div key={c} style={{ width: 24, height: 24, borderRadius: 12, background: c, opacity: 0.8 }} />)}
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.dim, marginLeft: 14 }}>time.rules</div>
        </div>
        <div style={{ padding: "46px 50px", fontFamily: MONO, fontWeight: 800, color: C.white }}>
          <div style={{ fontSize: 56, color: C.dim }}>1 minute =</div>
          <div style={{ fontSize: 104, marginTop: 6 }}>sec <span style={{ color: col }}>0 … 59</span></div>
          <div style={{ fontSize: 60, marginTop: 30, color: hit ? C.orange : C.green, opacity: Math.min(1, (hit ? err : check) * 1.5) }}>{hit ? "✗ sec = 60 ?!" : "✓ always"}</div>
        </div>
      </div>
      {/* flying 60 */}
      {fly > 0 && !hit && (
        <div style={{ position: "absolute", left: lerp(1150, 620, fly), top: lerp(1100, 720, fly), rotate: `${lerp(40, 0, fly)}deg` }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 110, color: C.navy, background: C.orange, padding: "0 26px", borderRadius: 26, boxShadow: `0 0 40px ${C.orange}` }}>60</div>
        </div>
      )}
      <Tag k={err} text="ERROR" color={C.orange} y={1090} size={74} fill />
    </Scene>
  );
};

// ---------- scene 5: servers + sites ----------
const Servers: React.FC = () => {
  const t = useT();
  const a = LS(8), b = LS(10);
  const rack = pop(t, LS(8) + 0.05, 12);
  const bug = pop(t, W(8, 1), 9);
  const spin = ramp(t, W(8, 5), 0.3);
  const load = lerp(0.12, 1, ramp(t, W(8, 5), WE(8, 8) - W(8, 5), INOUT));
  const hot = ramp(t, W(8, 7), 0.4);
  const down = t >= W(9, 9);
  const stamp = pop(t, W(9, 9), 9);
  const sites = [["Reddit", W(9, 1)], ["LinkedIn", W(9, 2)], ["airline booking", W(9, 5)]] as const;
  return (
    <Scene a={a} b={b}>
      <div style={{ position: "absolute", left: 170, width: 740, top: 330, opacity: Math.min(1, rack * 1.5), scale: `${lerp(0.7, 1, rack)}` }}>
        {[0, 1, 2].map((i) => {
          const l = Math.min(1, load + Math.sin(t * 13 + i) * 0.03 * spin);
          const c = hot > 0.5 ? C.orange : C.green;
          return (
            <div key={i} style={{ position: "relative", height: 150, marginBottom: 18, borderRadius: 22, background: "rgba(13,22,48,.96)", border: `4px solid ${hot > 0.5 ? C.orange : "rgba(245,241,232,.25)"}`, boxShadow: hot ? `0 0 ${50 * hot}px rgba(251,146,60,${0.45 * hot})` : undefined }}>
              {/* fan */}
              <svg style={{ position: "absolute", left: 26, top: 21 }} width={108} height={108} viewBox="-50 -50 100 100">
                <circle r={46} fill="none" stroke="rgba(245,241,232,.35)" strokeWidth={5} />
                <g transform={`rotate(${t * (40 + spin * 1400) + i * 40})`}>{[0, 120, 240].map((r) => <path key={r} d="M0 0 Q 22 -10 36 -4 Q 24 8 0 0" fill={c} transform={`rotate(${r})`} />)}</g>
              </svg>
              <div style={{ position: "absolute", left: 160, top: 26, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.dim }}>server {i + 1} · CPU</div>
              <div style={{ position: "absolute", left: 160, right: 150, top: 80, height: 40, borderRadius: 12, background: "rgba(245,241,232,.1)", overflow: "hidden" }}>
                <div style={{ width: `${l * 100}%`, height: "100%", background: c, boxShadow: `0 0 20px ${c}` }} />
              </div>
              <div style={{ position: "absolute", right: 22, top: 70, fontFamily: MONO, fontWeight: 800, fontSize: 48, color: c, width: 120, textAlign: "right" }}>{Math.round(l * 100)}%</div>
            </div>
          );
        })}
      </div>
      {/* Linux bug */}
      {bug > 0 && (
        <div style={{ position: "absolute", left: 800, top: 120, opacity: Math.min(1, bug * 1.5), scale: `${lerp(2, 1, Math.min(1, bug))}`, rotate: `${Math.sin(t * 12) * 8}deg` }}>
          <svg width={150} height={150} viewBox="-60 -60 120 120" style={{ overflow: "visible", filter: `drop-shadow(0 0 16px ${C.orange})` }}>
            {[-1, 1].map((s) => [-22, 0, 22].map((y) => <line key={`${s}${y}`} x1={0} y1={y} x2={s * 52} y2={y + (y / 2)} stroke={C.orange} strokeWidth={7} strokeLinecap="round" />))}
            <ellipse cx={0} cy={6} rx={30} ry={40} fill={C.orange} />
            <circle cx={0} cy={-38} r={18} fill={C.orange} />
            <line x1={0} y1={-20} x2={0} y2={44} stroke={C.navy} strokeWidth={4} />
          </svg>
          <div style={{ textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.orange, marginTop: -6 }}>Linux bug</div>
        </div>
      )}
      {/* sites */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 880, display: "flex", justifyContent: "center", gap: 22 }}>
        {sites.map(([name, at], i) => {
          const k = pop(t, at, 11);
          const tilt = down ? lerp(0, i % 2 ? 7 : -7, Math.min(1, stamp)) : 0;
          return (
            <div key={name} style={{ width: i === 2 ? 340 : 290, height: 200, borderRadius: 26, background: down ? "rgba(251,146,60,.16)" : "rgba(13,22,48,.96)", border: `4px solid ${down ? C.orange : C.green}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: Math.min(1, k * 1.5) * (down ? 0.85 : 1), scale: `${lerp(0.4, 1, k)}`, rotate: `${tilt}deg`, translate: `0px ${down ? Math.min(1, stamp) * 30 : 0}px` }}>
              <div style={{ width: 120, height: 14, borderRadius: 7, background: down ? C.orange : "rgba(245,241,232,.3)" }} />
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: i === 2 ? 44 : 50, color: C.white, textAlign: "center", lineHeight: 1.05 }}>{name}</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: down ? C.orange : C.green }}>{down ? "● offline" : "● online"}</div>
            </div>
          );
        })}
      </div>
      {stamp > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center", opacity: Math.min(1, stamp * 1.5) }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: C.orange, border: `8px solid ${C.orange}`, padding: "0 40px", borderRadius: 20, rotate: "-6deg", scale: `${lerp(2.2, 1, Math.min(1, stamp))}`, background: "rgba(10,18,38,.85)" }}>DOWN</div>
        </div>
      )}
    </Scene>
  );
};

// ---------- scene 6: Google's smear ----------
const GX = 130, GY = 560, GW = 820, GH = 380;
const Smear: React.FC = () => {
  const t = useT();
  const a = LS(10), b = LS(12);
  const ax = ramp(t, LS(10) + 0.05, 0.5);
  const step = ramp(t, W(10, 0) + 0.2, 0.5);
  const morph = ramp(t, W(10, 2), 0.9, INOUT);
  const span = ramp(t, W(10, 6), WE(10, 8) - W(10, 6), INOUT);
  const clock = pop(t, LS(11) - 0.05, 12);
  const rolled = t >= W(11, 3);
  const no60 = pop(t, W(11, 5), 10);
  const mid = GX + GW / 2;
  const half = lerp(4, 300, Math.max(morph, 0)) * lerp(0.7, 1, span);
  // curve: 0 before mid-half, linear to 1 at mid+half
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const x = GX + (i / 80) * GW;
    const stepY = x < mid ? 0 : 1;
    const rampY = Math.min(1, Math.max(0, (x - (mid - half)) / (2 * half)));
    const y = lerp(stepY, rampY, morph);
    pts.push(`${x} ${GY + GH - 60 - y * (GH - 140)}`);
  }
  return (
    <Scene a={a} b={b}>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.white, opacity: ax }}>
        Google's fix: <span style={{ color: C.green }}>smear it</span>
      </div>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: ax }} width={1080} height={1920}>
        <rect x={GX - 30} y={GY - 40} width={GW + 60} height={GH + 80} rx={30} fill="rgba(13,22,48,.92)" stroke="rgba(245,241,232,.2)" strokeWidth={3} />
        <line x1={GX} y1={GY + GH - 40} x2={GX + GW} y2={GY + GH - 40} stroke="rgba(245,241,232,.5)" strokeWidth={4} />
        <line x1={mid} y1={GY} x2={mid} y2={GY + GH - 40} stroke="rgba(245,241,232,.25)" strokeWidth={3} strokeDasharray="10 10" />
        <path d={"M" + pts.join(" L")} fill="none" stroke={morph > 0.5 ? C.green : C.orange} strokeWidth={9} strokeLinejoin="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - step)} style={{ filter: `drop-shadow(0 0 10px ${morph > 0.5 ? C.green : C.orange})` }} />
        {span > 0 && (
          <g opacity={span}>
            <path d={`M${mid - half} ${GY + 30} L${mid - half} ${GY + 10} L${mid + half} ${GY + 10} L${mid + half} ${GY + 30}`} fill="none" stroke={C.green} strokeWidth={5} />
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: GX, width: GW, top: GY - 28, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.green, opacity: span }}>many hours</div>
      <div style={{ position: "absolute", left: mid - 150, width: 300, top: GY + GH - 30, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.dim, opacity: ax }}>midnight</div>
      <div style={{ position: "absolute", left: GX + GW - 220, width: 220, textAlign: "right", top: GY + 100, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.dim, opacity: ax }}>+1 s</div>
      <div style={{ position: "absolute", left: mid + 30, top: GY + 120, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.orange, opacity: step * (1 - morph) }}>jump!</div>
      {/* smeared clock */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, opacity: Math.min(1, clock * 1.5), scale: `${lerp(0.6, 1, clock)}` }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 104, color: C.white, padding: "6px 30px", borderRadius: 26, background: "rgba(13,22,48,.96)", border: `4px solid ${C.green}`, fontVariantNumeric: "tabular-nums" }}>
          {rolled ? <><span style={{ color: C.green }}>00:00:00</span></> : <>23:59:<span style={{ color: C.green }}>59</span></>}
        </div>
        <div style={{ position: "relative", fontFamily: MONO, fontWeight: 800, fontSize: 80, color: C.orange, opacity: Math.min(1, no60 * 1.5), scale: `${lerp(0.4, 1, no60)}` }}>
          :60
          <div style={{ position: "absolute", left: -10, right: -10, top: "48%", height: 10, background: C.green, borderRadius: 5, rotate: "-14deg", boxShadow: `0 0 16px ${C.green}` }} />
        </div>
      </div>
    </Scene>
  );
};

// ---------- scene 7: the vote ----------
const Vote: React.FC = () => {
  const t = useT();
  const a = LS(12);
  const box = pop(t, LS(12) + 0.05, 12);
  const cards = [0, 1, 2, 3, 4].map((i) => ramp(t, W(12, 3) + i * 0.1, 0.35));
  const chip = pop(t, W(12, 4), 11);
  const stamp = pop(t, W(12, 5), 9);
  const tl = ramp(t, W(12, 6), 0.5);
  const y35 = pop(t, W(12, 9), 9);
  return (
    <Scene a={a} b={RET}>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.white, opacity: Math.min(1, box * 1.5) }}>
        The <span style={{ color: C.green }}>timekeepers</span> vote
      </div>
      {/* ballot box */}
      <div style={{ position: "absolute", left: 120, top: 520, width: 360, height: 330, opacity: Math.min(1, box * 1.5), scale: `${lerp(0.6, 1, box)}` }}>
        {cards.map((k, i) => k > 0 && k < 1 && (
          <div key={i} style={{ position: "absolute", left: 110 + (i % 2) * 20, top: lerp(-170, 40, k), width: 140, height: 90, borderRadius: 12, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.navy, rotate: `${(i % 2 ? 6 : -6)}deg` }}>YES</div>
        ))}
        <div style={{ position: "absolute", left: 0, top: 70, width: 360, height: 260, borderRadius: 26, background: "rgba(13,22,48,.97)", border: `5px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 44, color: C.green }}>vote</div>
        <div style={{ position: "absolute", left: 100, top: 60, width: 160, height: 22, borderRadius: 11, background: "#02040A" }} />
      </div>
      {/* +1 s chip stamped SCRAP */}
      <div style={{ position: "absolute", left: 560, top: 600, width: 400, height: 220, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, chip * 1.5), scale: `${lerp(0.4, 1, chip)}` }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: C.orange, padding: "14px 30px", borderRadius: 24, border: `5px solid ${C.orange}`, background: "rgba(10,18,38,.92)", opacity: 1 - stamp * 0.45, textAlign: "center", lineHeight: 1.1 }}>+1 s<br /><span style={{ fontSize: 34 }}>leap seconds</span></div>
        {stamp > 0 && <div style={{ position: "absolute", fontFamily: MONO, fontWeight: 800, fontSize: 84, color: C.green, border: `8px solid ${C.green}`, padding: "0 26px", borderRadius: 18, rotate: "-12deg", scale: `${lerp(2.2, 1, Math.min(1, stamp))}`, background: "rgba(10,18,38,.8)", opacity: Math.min(1, stamp * 1.5) }}>SCRAP</div>}
      </div>
      {/* timeline */}
      <div style={{ position: "absolute", left: 110, right: 110, top: 1060, opacity: tl }}>
        <div style={{ position: "relative", height: 12, borderRadius: 6, background: `linear-gradient(90deg, ${C.orange} 0%, ${C.orange} ${lerp(0, 82, tl)}%, rgba(245,241,232,.2) ${lerp(0, 82, tl)}%)` }}>
          <div style={{ position: "absolute", left: "30%", top: -54, fontFamily: MONO, fontWeight: 800, fontSize: 36, color: C.dim, translate: "-50% 0" }}>2012</div>
          <div style={{ position: "absolute", left: "30%", top: -12, width: 6, height: 36, background: C.dim, translate: "-50% 0" }} />
          <div style={{ position: "absolute", left: "82%", top: -100, translate: "-50% 0", opacity: Math.min(1, y35 * 1.5), scale: `${lerp(0.4, 1, y35)}` }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 60, color: C.navy, background: C.green, padding: "0 22px", borderRadius: 16, boxShadow: `0 0 40px ${C.green}` }}>2035</div>
          </div>
          <div style={{ position: "absolute", left: "82%", top: -16, width: 14, height: 44, borderRadius: 7, background: C.green, translate: "-50% 0", opacity: y35 }} />
        </div>
        <div style={{ marginTop: 26, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.dim, textAlign: "center" }}>leap seconds end by 2035</div>
      </div>
    </Scene>
  );
};

// ---------- loop ending: back to the exact frame-0 composition ----------
const Loop: React.FC = () => (
  <Scene a={RET} b={END + 2} exit={false}>
    <Background retro={0} time={0} />
    <HookView lt={0} />
  </Scene>
);

// ---------- sound cues ----------
type Cue = [number, string, number];
const SFX: Cue[] = [
  [0, "pop", 0.55], [0.02, "riser", 0.25], [0.47, "tick", 0.6], [W(0, 3), "impact", 0.55], [W(0, 3) + 0.03, "chime", 0.45], [W(0, 4) + 0.3, "tick", 0.35],
  [LS(1) - 0.15, "whoosh", 0.5], [W(1, 1), "pop", 0.55], [W(1, 2), "stamp", 0.45],
  [W(2, 0), "enter", 0.45], [W(2, 2), "tick", 0.6], [W(2, 4), "tick", 0.6], [W(2, 4) + 0.8, "pop", 0.35],
  [W(3, 1) - 0.05, "riser", 0.3], [W(3, 1), "error", 0.5], [W(3, 1) + 0.02, "impact", 0.5], [W(3, 1) + 0.15, "pop", 0.45],
  [LS(4) - 0.15, "whoosh", 0.5], [W(4, 1), "chime", 0.5], [W(4, 1) + 0.02, "pop", 0.5],
  [W(5, 0), "click", 0.4], [W(5, 2), "vortex", 0.3], [W(5, 4), "tick", 0.4], [W(5, 6), "tick", 0.35], [W(5, 7), "error", 0.35], [W(5, 7) + 0.25, "stamp", 0.45],
  [LS(6) - 0.15, "whoosh", 0.5], [LS(6) + 0.05, "enter", 0.4], [W(6, 3), "chime", 0.4], [W(6, 5), "key", 0.35],
  [W(7, 1) - 0.15, "whoosh", 0.4], [W(7, 2) + 0.1, "impact", 0.55], [W(7, 2) + 0.12, "error", 0.5],
  [LS(8) - 0.15, "whoosh", 0.5], [LS(8) + 0.05, "pop", 0.4], [W(8, 1), "zap", 0.5], [W(8, 5), "riser", 0.35], [W(8, 7), "vortex", 0.3], [WE(8, 8), "error", 0.35],
  [W(9, 1), "pop", 0.5], [W(9, 2), "pop", 0.5], [W(9, 5), "pop", 0.5], [W(9, 9), "stamp", 0.6], [W(9, 9) + 0.03, "impact", 0.5],
  [LS(10) - 0.15, "whoosh", 0.5], [W(10, 0) + 0.2, "click", 0.4], [W(10, 2), "riser", 0.35], [W(10, 2) + 0.9, "chime", 0.4], [W(10, 6), "whoosh", 0.3],
  [LS(11) - 0.05, "pop", 0.45], [W(11, 3), "tick", 0.6], [W(11, 5), "stamp", 0.45],
  [LS(12) - 0.15, "whoosh", 0.5], [LS(12) + 0.05, "enter", 0.4], ...[0, 1, 2, 3, 4].map((i): Cue => [W(12, 3) + i * 0.1 + 0.3, "click", 0.35]),
  [W(12, 4), "pop", 0.45], [W(12, 5), "stamp", 0.6], [W(12, 6), "whoosh", 0.3], [W(12, 9), "chime", 0.5], [W(12, 9) + 0.02, "pop", 0.5],
  [RET - 0.1, "rewind", 0.35],
];

export const LeapSecond: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    <Background retro={0} />
    <Hook />
    <Clock />
    <Spin />
    <Software />
    <Servers />
    <Smear />
    <Vote />
    <Loop />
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
