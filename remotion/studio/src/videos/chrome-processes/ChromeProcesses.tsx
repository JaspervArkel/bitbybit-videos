/*
 * STORYBOARD — "Why Chrome eats your memory". One world: a browser window that turns out to be many walled boxes.
 * Real values: our 29 Nov test (Chromium, site isolation on, 10 tabs on 10 different sites, each page embedding
 * 3 third-party frames from 6 shared embed sites) = 22 OS processes: 1 browser, 2 helpers (zygote), 1 GPU,
 * 1 network service, 17 renderers (10 tabs, 6 embedded sites, 1 spare). On screen it is labelled "our test".
 * Generic browser + task manager drawings, no logos.
 *  L0  "Your browser is dozens of programs pretending to be one."  Frame 0: headline "Your browser is / DOZENS /
 *        of programs" + one browser window with a fan of process cards already spilling out behind it (fan keeps
 *        opening). Cards flash orange on "dozens"; on "pretending" they slide back behind the window, window
 *        glows + "1 app?" tag on "one".
 *  L1  "Open your task manager and count."  New scene: generic Task Manager window; rows cascade in from "Open"
 *        to "count"; big counter above climbs to 22 and stamps on "count" ("processes · 10 tabs").
 *  L2  "Chrome runs different websites in separate processes,"  New scene: browser window with 3 tabs (news,
 *        video, mail); tabs pulse on "different websites"; on "separate processes" the window splits into 3 boxes,
 *        each with a "process" chip.
 *  L3  "each walled off from the others."   Green walls slam down between the boxes on "walled" (stamp).
 *  L4  "If one site crashes,"               Middle box goes orange, shakes, sad face + "crashed" on "crashes".
 *  L5  "only its own tab goes down."        Middle box drops and dims on "goes down"; neighbours keep scrolling,
 *        "✓ still running" tags on "tab".
 *  L6  "If a malicious page breaks in,"     New scene: one process box; an orange malware bug lands on the page on
 *        "malicious"; cracks + box border turns orange on "breaks in".
 *  L7  "it's stuck inside a sandbox."       Bug bounces against the walls on "stuck"; sandbox bars + lock close on
 *        "sandbox"; locked chips outside (files, camera, other tabs) stay green.
 *  L8  "The price is memory."               New scene: memory bar at top; price tag "price:" on "price"; bar label
 *        lights orange on "memory".
 *  L9  "Every process carries its own engine"  10 process boxes pop in from "Every"; a spinning engine gear in each
 *        on "engine"; each adds a block to the memory bar.
 *  L10 "for drawing web pages."             Each gear paints a tiny page (lines draw) on "drawing"/"pages".
 *  L11 "That's a big part of why Chrome looks so hungry."  Bar keeps filling to ~92%, turns orange and shakes on
 *        "hungry"; "hungry" tag.
 *  L12 "You're paying for walls between your tabs."  New scene (implication ending): row of 4 tabs, walls rise
 *        between them on "walls", each tab gets its own memory block; takeaway "Your memory pays for / WALLS".
 */
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Background, Bug, C, FPS, INOUT, Line, MONO, SANS, Scene, lerp, makeTiming, pop, ramp, shake, useT } from "../../lib/ui";
import { Captions } from "../../lib/Captions";
import words from "./words.json";

const T = makeTiming(words as Line[], 2.4);
const { W, WE, LS } = T;
export const CHROME_PROCESSES_FRAMES = T.TOTAL_FRAMES;
const A = (p: string) => staticFile(`videos/chrome-processes/${p}`);
const k15 = (k: number) => Math.min(1, k * 1.5);

// ---------- pieces ----------
const SITES = ["news", "video", "mail", "shop", "maps", "chat", "docs", "weather", "recipes", "music"];
const SITE_COL = ["#60A5FA", "#F472B6", "#FBBF24", "#A78BFA", "#34D399", "#38BDF8", "#F5F1E8", "#FCD34D", "#FB7185", "#4ADE80"];

/** fake page content: scrolling blocks */
const PageBody: React.FC<{ w: number; h: number; col: string; scroll?: number; dim?: number }> = ({ w, h, col, scroll = 0, dim = 0 }) => {
  const rows = [0, 1, 2, 3, 4, 5, 6, 7];
  const off = scroll % 120;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", opacity: 1 - dim * 0.75 }}>
      {rows.map((i) => {
        const y = 18 + i * 60 - off;
        const big = i % 4 === 0;
        return big ? (
          <div key={i} style={{ position: "absolute", left: 18, top: y, width: w - 36, height: 100, borderRadius: 12, background: col, opacity: 0.32 }} />
        ) : (
          <div key={i} style={{ position: "absolute", left: 18, top: y + 40, width: (w - 36) * (i % 2 ? 0.8 : 0.6), height: 14, borderRadius: 7, background: "rgba(245,241,232,.35)" }} />
        );
      })}
    </div>
  );
};

/** generic browser window */
const BrowserWin: React.FC<{ x: number; y: number; w: number; h: number; tabs: string[]; active?: number; glow?: number; tabPulse?: number; scroll?: number; chromeK?: number; children?: React.ReactNode }> = ({ x, y, w, h, tabs, active = 0, glow = 0, tabPulse = 0, scroll = 0, chromeK = 1, children }) => {
  const tw = Math.min(200, (w - 140) / tabs.length);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, background: `rgba(13,22,48,${0.98 * chromeK})`, border: `4px solid rgba(245,241,232,${0.3 * chromeK})`, boxShadow: glow ? `0 0 ${70 * glow}px rgba(74,222,128,${0.55 * glow}), 0 30px 60px rgba(0,0,0,.5)` : `0 30px 60px rgba(0,0,0,${0.5 * chromeK})`, overflow: "hidden" }}>
      <div style={{ opacity: chromeK }}>
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 64, background: "#16244A" }} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 22 + i * 30, top: 24, width: 18, height: 18, borderRadius: 9, background: ["#FB7185", "#FBBF24", "#4ADE80"][i], opacity: 0.8 }} />)}
        {tabs.map((s, i) => (
          <div key={i} style={{ position: "absolute", left: 120 + i * tw, top: 12, width: tw - 8, height: 52, borderRadius: "14px 14px 0 0", background: i === active ? "#1F3263" : "rgba(31,50,99,.45)", display: "flex", alignItems: "center", gap: 8, paddingLeft: 12, overflow: "hidden", scale: `${1 + tabPulse * 0.08 * (i === Math.floor((tabPulse * 10) % tabs.length) ? 1 : 0.5)}` }}>
            <div style={{ width: 16, height: 16, borderRadius: 5, background: SITE_COL[SITES.indexOf(s) >= 0 ? SITES.indexOf(s) : i % 10], flexShrink: 0 }} />
            {tw > 90 && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: C.white, whiteSpace: "nowrap" }}>{s}</div>}
          </div>
        ))}
        <div style={{ position: "absolute", left: 20, right: 20, top: 76, height: 44, borderRadius: 22, background: "#0A1226", border: "2px solid rgba(245,241,232,.12)" }}>
          <div style={{ position: "absolute", left: 24, top: 13, width: 220, height: 14, borderRadius: 7, background: "rgba(245,241,232,.25)" }} />
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, top: 134, bottom: 20, borderRadius: 14, background: "#0A1226", overflow: "hidden" }}>
          <PageBody w={w - 40} h={h - 154} col={SITE_COL[SITES.indexOf(tabs[active]) >= 0 ? SITES.indexOf(tabs[active]) : 0]} scroll={scroll} />
        </div>
      </div>
      {children}
    </div>
  );
};

const Tag: React.FC<{ k: number; text: React.ReactNode; color?: string; size?: number; x?: number; y: number; w?: number }> = ({ k, text, color = C.green, size = 54, x = 0, y, w = 1080 }) =>
  k <= 0.001 ? null : (
    <div style={{ position: "absolute", top: y, left: x, width: w, display: "flex", justifyContent: "center", opacity: k15(k) }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color, padding: `${size * 0.16}px ${size * 0.42}px`, borderRadius: size * 0.34, border: `4px solid ${color}`, background: "rgba(10,18,38,.92)", boxShadow: `0 0 40px ${color}55`, scale: `${lerp(0.4, 1, k)}`, whiteSpace: "nowrap", letterSpacing: 1 }}>{text}</div>
    </div>
  );

/** engine gear */
const Gear: React.FC<{ size: number; rot: number; color?: string }> = ({ size, rot, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", rotate: `${rot}deg`, filter: `drop-shadow(0 0 8px ${color})` }}>
    {[...Array(8)].map((_, i) => <rect key={i} x={44} y={4} width={12} height={20} rx={3} fill={color} transform={`rotate(${i * 45} 50 50)`} />)}
    <circle cx={50} cy={50} r={30} fill="none" stroke={color} strokeWidth={10} />
    <circle cx={50} cy={50} r={9} fill={color} />
  </svg>
);

/** generic malware bug (design 120x120) */
const Malware: React.FC<{ size: number; k?: number }> = ({ size, k = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: "visible", scale: `${lerp(0.3, 1, k)}`, opacity: k15(k), filter: `drop-shadow(0 0 16px ${C.orange})` }}>
    {[-1, 1].map((s) => [30, 55, 80].map((y, i) => <line key={`${s}${y}`} x1={60} y1={y} x2={60 + s * 52} y2={y + (i - 1) * 14} stroke={C.orange} strokeWidth={7} strokeLinecap="round" />))}
    <line x1={48} y1={22} x2={36} y2={4} stroke={C.orange} strokeWidth={6} strokeLinecap="round" />
    <line x1={72} y1={22} x2={84} y2={4} stroke={C.orange} strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={60} cy={66} rx={30} ry={40} fill={C.orange} />
    <circle cx={60} cy={28} r={18} fill={C.orange} />
    <circle cx={53} cy={26} r={5} fill={C.navy} />
    <circle cx={67} cy={26} r={5} fill={C.navy} />
    <line x1={60} y1={40} x2={60} y2={104} stroke={C.navy} strokeWidth={4} />
  </svg>
);

// ---------- scene 1: hook ----------
const WIN = { x: 200, y: 720, w: 680, h: 480 };
const FAN = 12;
const Hook: React.FC = () => {
  const t = useT();
  const b = LS(1);
  // fan opens from 0.45 (frame 0) to 1 by "dozens", closes on "pretending … one"
  const open = lerp(0.7, 1, ramp(t, 0, W(0, 3) + 0.2, INOUT)) * (1 - ramp(t, W(0, 6), W(0, 9) - W(0, 6), INOUT));
  const hot = ramp(t, W(0, 3), 0.15) * (1 - ramp(t, W(0, 5), 0.5));
  const one = pop(t, W(0, 9), 10);
  const glow = Math.min(1, one) * (1 - ramp(t, W(0, 9) + 0.4, 0.5) * 0.5);
  const zoomOut = ramp(t, b - 0.5, 0.5, INOUT);
  return (
    <Scene a={0} b={b} enter={false}>
      <div style={{ position: "absolute", top: 168, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: C.white, letterSpacing: -1 }}>Your browser is</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 168, lineHeight: 1.08, color: C.orange, textShadow: "0 0 50px rgba(251,146,60,.55)" }}>DOZENS</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, lineHeight: 1.0, color: C.white, letterSpacing: -1 }}>of programs</div>
      </div>
      <div style={{ position: "absolute", inset: 0, scale: `${lerp(1, 1.25, zoomOut)}`, transformOrigin: "540px 920px" }}>
        {/* process cards fanning out from behind the window */}
        {[...Array(FAN)].map((_, i) => {
          const side = i % 2 ? 1 : -1;
          const r = Math.floor(i / 2);
          const ang = side * (5 + r * 3.6) * open;
          const dx = side * (40 + r * 26) * open;
          const dy = (-150 + r * 22) * open;
          const lbl = i < 2 ? (i ? "GPU" : "browser") : i === 2 ? "network" : `tab: ${SITES[(i - 3) % 10]}`;
          const col = hot > 0 ? C.orange : C.green;
          return (
            <div key={i} style={{ position: "absolute", left: WIN.x + 110 + dx, top: WIN.y + 90 + dy + Math.sin(t * 3 + i) * 6 * open, width: WIN.w - 220, height: 300, borderRadius: 22, background: "#0D1630", border: `4px solid ${col}`, rotate: `${ang}deg`, transformOrigin: "50% 120%", opacity: 0.55 + 0.45 * open, boxShadow: `0 0 ${30 * (0.4 + hot)}px ${col}66` }}>
              <div style={{ position: "absolute", left: side < 0 ? 18 : undefined, right: side > 0 ? 18 : undefined, top: 14, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: col }}>{lbl}</div>
            </div>
          );
        })}
        <BrowserWin x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} tabs={SITES.slice(0, 5)} glow={glow} scroll={t * 60} />
        <Tag k={one} text="1 app?" y={WIN.y + WIN.h + 30} size={56} />
      </div>
    </Scene>
  );
};

// ---------- scene 2: task manager ----------
const ROWS: [string, string][] = [
  ["Browser", "main"], ["GPU process", "helper"], ["Network service", "helper"], ["Helper", "helper"], ["Helper", "helper"],
  ...SITES.map((s): [string, string] => [`Tab: ${s}`, "tab"]),
  ["Subframe: ad network", "frame"], ["Subframe: ad network", "frame"], ["Subframe: ad network", "frame"],
  ["Subframe: video player", "frame"], ["Subframe: video player", "frame"], ["Subframe: social", "frame"], ["Spare renderer", "helper"],
];
const TM = { x: 90, y: 470, w: 900, rowH: 34 };
const TaskMgr: React.FC = () => {
  const t = useT();
  const a = LS(1), b = LS(2);
  const winK = pop(t, W(1, 0) - 0.1, 13);
  const r0 = W(1, 1), r1 = W(1, 5) - 0.05;
  const rowAt = (i: number) => lerp(r0, r1, i / (ROWS.length - 1));
  const n = ROWS.filter((_, i) => t >= rowAt(i)).length;
  const stamp = pop(t, W(1, 5), 9);
  const big = 1 + Math.max(0, 1 - stamp) * 0.25;
  return (
    <Scene a={a} b={b}>
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", opacity: k15(winK) }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, lineHeight: 1, color: n >= ROWS.length ? C.orange : C.green, textShadow: `0 0 40px ${n >= ROWS.length ? "rgba(251,146,60,.55)" : "rgba(74,222,128,.45)"}`, scale: `${t >= W(1, 5) ? big : 1}`, fontVariantNumeric: "tabular-nums" }}>{n}</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.white, marginTop: 4 }}>processes · 10 tabs <span style={{ color: C.dim }}>(our test)</span></div>
      </div>
      <div style={{ position: "absolute", left: TM.x, top: TM.y, width: TM.w, height: 64 + 44 + ROWS.length * TM.rowH + 18, borderRadius: 22, background: "rgba(13,22,48,.97)", border: "3px solid rgba(245,241,232,.25)", overflow: "hidden", opacity: k15(winK), scale: `${lerp(0.85, 1, winK)}`, boxShadow: "0 30px 60px rgba(0,0,0,.5)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, background: "#16244A", display: "flex", alignItems: "center", paddingLeft: 26, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.white }}>Task Manager</div>
        <div style={{ position: "absolute", left: 26, right: 26, top: 64 + 8, height: 30, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.dim }}>
          <span>Name</span><span>Memory</span>
        </div>
        {ROWS.map(([name, kind], i) => {
          const k = ramp(t, rowAt(i), 0.12);
          if (k <= 0) return null;
          const col = kind === "tab" ? C.green : kind === "frame" ? "#93C5FD" : C.white;
          const mem = [148, 96, 34, 12, 9, 88, 141, 77, 103, 69, 54, 61, 93, 72, 58, 41, 39, 44, 66, 63, 28, 21][i];
          return (
            <div key={i} style={{ position: "absolute", left: 18, right: 18, top: 64 + 44 + i * TM.rowH, height: TM.rowH - 4, borderRadius: 8, background: i === n - 1 && n < ROWS.length ? "rgba(74,222,128,.18)" : i % 2 ? "rgba(245,241,232,.04)" : "transparent", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", opacity: k, translate: `${(1 - k) * 40}px 0px` }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 23, color: col }}>■ {name}</span>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 23, color: C.dim }}>{mem} MB</span>
            </div>
          );
        })}
      </div>
    </Scene>
  );
};

// ---------- scene 3: separate processes, walls, crash ----------
const BOX_Y = 560, BOX_H = 640;
const Split: React.FC = () => {
  const t = useT();
  const a = LS(2), b = LS(6);
  const winK = pop(t, LS(2), 13);
  const pulse = ramp(t, W(2, 2), WE(2, 3) - W(2, 2));
  const tabPulse = pulse > 0 && pulse < 1 ? pulse : 0;
  const split = ramp(t, W(2, 5), 0.6, INOUT);
  const chips = pop(t, W(2, 6), 11);
  const walls = ramp(t, W(3, 1), 0.22);
  const wallHit = pop(t, W(3, 1) + 0.2, 8);
  const crash = ramp(t, W(4, 3), 0.15);
  const face = pop(t, W(4, 3), 9);
  const down = ramp(t, W(5, 4), 0.5, INOUT);
  const ok = pop(t, W(5, 3), 11);
  const tabs3 = ["news", "video", "mail"];
  // joined: three 300-wide panes inside one 900 window at x 90; split: 280-wide boxes at 60/400/740
  const paneX = (i: number) => lerp(90 + i * 300, 60 + i * 340, split);
  const paneW = lerp(300, 280, split);
  return (
    <Scene a={a} b={b}>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.white, opacity: k15(winK) }}>
        one site = <span style={{ fontFamily: MONO, color: C.green }}>one process</span>
      </div>
      {/* the single window frame, fading as it splits */}
      <div style={{ opacity: k15(winK) * (1 - split), scale: `${lerp(0.9, 1, winK)}` }}>
        <BrowserWin x={90} y={BOX_Y - 140} w={900} h={BOX_H + 140} tabs={tabs3} tabPulse={tabPulse} scroll={0} chromeK={1}>
          <div />
        </BrowserWin>
      </div>
      {tabs3.map((s, i) => {
        const isMid = i === 1;
        const cr = isMid ? crash : 0;
        const sx = isMid ? shake(t, W(4, 3), 16, 0.5) : 0;
        const dn = isMid ? down : 0;
        const col = cr > 0.5 ? C.orange : SITE_COL[SITES.indexOf(s)];
        const border = cr > 0.5 ? C.orange : split > 0.5 ? C.green : "transparent";
        return (
          <div key={s} style={{ position: "absolute", left: paneX(i) + sx, top: BOX_Y + dn * 120, width: paneW, height: BOX_H, borderRadius: lerp(0, 22, split), background: "#0A1226", border: `4px solid ${border}`, opacity: k15(winK) * (1 - dn * 0.55), boxShadow: split > 0.5 ? `0 0 30px ${border}44` : undefined, overflow: "hidden", rotate: `${dn * (isMid ? 6 : 0)}deg` }}>
            {/* per-box tab header appears with split */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60 * split, background: "#16244A", display: "flex", alignItems: "center", gap: 10, paddingLeft: 16, overflow: "hidden" }}>
              <div style={{ width: 18, height: 18, borderRadius: 5, background: SITE_COL[SITES.indexOf(s)] }} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.white }}>{s}</div>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 60 * split, bottom: 0 }}>
              <PageBody w={paneW} h={BOX_H} col={col} scroll={cr > 0.5 ? 0 : t * (50 + i * 15)} dim={cr > 0.5 ? 0.6 : 0} />
            </div>
            {isMid && face > 0 && (
              <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", flexDirection: "column", alignItems: "center", opacity: k15(face), scale: `${lerp(0.4, 1, Math.min(1.2, face))}` }}>
                <svg width={130} height={130} viewBox="0 0 100 100"><circle cx={50} cy={50} r={44} fill="none" stroke={C.orange} strokeWidth={7} /><circle cx={35} cy={40} r={6} fill={C.orange} /><circle cx={65} cy={40} r={6} fill={C.orange} /><path d="M30 74 Q50 56 70 74" fill="none" stroke={C.orange} strokeWidth={7} strokeLinecap="round" /></svg>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.orange, marginTop: 10, background: "rgba(10,18,38,.9)", padding: "2px 12px", borderRadius: 10 }}>crashed</div>
              </div>
            )}
          </div>
        );
      })}
      {/* process chips under each box */}
      {tabs3.map((s, i) => (
        <div key={"c" + s} style={{ position: "absolute", left: 60 + i * 340, width: 280, top: BOX_Y + BOX_H + 24 + (i === 1 ? down * 120 : 0), display: "flex", justifyContent: "center", opacity: k15(chips) * (i === 1 ? 1 - down : 1) }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.green, border: `3px solid ${C.green}`, borderRadius: 12, padding: "2px 14px", background: "rgba(10,18,38,.9)", scale: `${lerp(0.4, 1, chips)}` }}>process {i + 1}</div>
        </div>
      ))}
      {/* walls */}
      {[0, 1].map((i) => {
        const x = 60 + 280 + i * 340 + 30 - 13;
        return (
          <div key={"w" + i} style={{ position: "absolute", left: x, top: BOX_Y - 40 - (1 - walls) * 800, width: 26, height: BOX_H + 80, borderRadius: 13, background: C.green, boxShadow: `0 0 ${30 + 30 * Math.max(0, 1 - wallHit)}px ${C.green}`, opacity: walls > 0 ? 1 : 0, scale: `1 ${1 + Math.max(0, 1 - Math.min(1, wallHit)) * 0.05}` }} />
        );
      })}
      {/* still running tags */}
      {[0, 2].map((i) => (
        <div key={"ok" + i} style={{ position: "absolute", left: 60 + i * 340, width: 280, top: BOX_Y + 260, display: "flex", justifyContent: "center", opacity: k15(ok) }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.navy, background: C.green, borderRadius: 12, padding: "6px 12px", scale: `${lerp(0.4, 1, ok)}`, boxShadow: `0 0 30px ${C.green}` }}>✓ still fine</div>
        </div>
      ))}
    </Scene>
  );
};

// ---------- scene 4: sandbox ----------
const SB = { x: 250, y: 520, w: 580, h: 560 };
const Sandbox: React.FC = () => {
  const t = useT();
  const a = LS(6), b = LS(8);
  const boxK = pop(t, LS(6), 13);
  const bugK = pop(t, W(6, 2), 10);
  const broke = ramp(t, W(6, 4), 0.2);
  const stuck = t >= W(7, 1) ? 1 : 0;
  const cage = ramp(t, W(7, 4), 0.35);
  const lock = pop(t, W(7, 4) + 0.15, 10);
  const safe = pop(t, W(7, 2), 11);
  // bug wanders; after "stuck" it bounces between walls
  const bt = Math.max(0, t - W(7, 1));
  const bx = stuck ? SB.x + 60 + Math.abs(((bt * 520) % 880) - 440) : SB.x + SB.w / 2 - 70 + Math.sin(t * 2) * 60;
  const by = stuck ? SB.y + 200 + Math.abs(((bt * 330) % 400) - 200) : SB.y + 220 + lerp(-200, 0, Math.min(1, bugK));
  const hitWall = stuck && (Math.abs(((bt * 520) % 880) - 440) < 30 || Math.abs(((bt * 520) % 880) - 440) > 410);
  const border = broke > 0 && cage < 1 ? C.orange : C.green;
  return (
    <Scene a={a} b={b}>
      <Tag k={pop(t, W(6, 2), 11) * (1 - ramp(t, W(7, 4) - 0.2, 0.2))} text="malicious page" color={C.orange} y={230} size={56} />
      <Tag k={pop(t, W(7, 4), 11)} text="sandbox" color={C.green} y={230} size={64} />
      <div style={{ position: "absolute", left: SB.x + (hitWall ? shake(t, t - 0.05, 6, 0.1) : 0), top: SB.y, width: SB.w, height: SB.h, borderRadius: 26, background: "#0A1226", border: `6px solid ${border}`, boxShadow: `0 0 ${40 + 40 * broke}px ${border}66`, opacity: k15(boxK), scale: `${lerp(0.85, 1, boxK)}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "#16244A", display: "flex", alignItems: "center", paddingLeft: 18, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: border }}>process · tab</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 60, bottom: 0 }}>
          <PageBody w={SB.w} h={SB.h} col={bugK > 0 ? C.orange : "#60A5FA"} scroll={t * 40} dim={0.3} />
        </div>
        {/* cracks */}
        {broke > 0 && (
          <svg style={{ position: "absolute", left: 0, top: 0, opacity: broke * (1 - cage * 0.7) }} width={SB.w} height={SB.h}>
            <path d="M40 90 L120 170 L90 240 L170 320" fill="none" stroke={C.orange} strokeWidth={6} />
            <path d="M540 120 L460 200 L500 280 L420 360" fill="none" stroke={C.orange} strokeWidth={6} />
          </svg>
        )}
        {/* cage bars */}
        {cage > 0 && [...Array(7)].map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 30 + i * 85, top: lerp(-SB.h, 0, cage), width: 14, height: SB.h, borderRadius: 7, background: C.green, opacity: 0.85, boxShadow: `0 0 16px ${C.green}` }} />
        ))}
      </div>
      {bugK > 0 && (
        <div style={{ position: "absolute", left: bx - (stuck ? 0 : 0), top: by, rotate: `${stuck ? bt * 200 : Math.sin(t * 6) * 10}deg` }}>
          <Malware size={130} k={bugK} />
        </div>
      )}
      {lock > 0 && (
        <div style={{ position: "absolute", left: SB.x + SB.w - 70, top: SB.y - 60, opacity: k15(lock), scale: `${lerp(0.3, 1, lock)}` }}>
          <svg width={120} height={130} viewBox="0 0 60 66"><path d="M14 30 V18 a16 16 0 0 1 32 0 V30" fill="none" stroke={C.green} strokeWidth={7} /><rect x={6} y={28} width={48} height={36} rx={8} fill={C.green} /><circle cx={30} cy={45} r={5} fill={C.navy} /></svg>
        </div>
      )}
      {/* things outside the sandbox stay safe */}
      <div style={{ position: "absolute", left: 0, right: 0, top: SB.y + SB.h + 40, display: "flex", justifyContent: "center", gap: 26, opacity: k15(safe) }}>
        {["your files", "camera", "other tabs"].map((s, i) => (
          <div key={s} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.green, border: `3px solid ${C.green}`, borderRadius: 14, padding: "6px 16px", background: "rgba(10,18,38,.9)", scale: `${lerp(0.4, 1, pop(t, W(7, 2) + i * 0.12, 11))}` }}>✓ {s}</div>
        ))}
      </div>
    </Scene>
  );
};

// ---------- scene 5: memory ----------
const BAR = { x: 90, y: 470, w: 900, h: 96 };
const GRID = (i: number) => ({ x: 90 + (i % 5) * 184, y: 700 + Math.floor(i / 5) * 290 });
const Memory: React.FC = () => {
  const t = useT();
  const a = LS(8), b = LS(12);
  const barK = pop(t, LS(8), 12);
  const price = pop(t, W(8, 1), 10);
  const memHot = ramp(t, W(8, 3), 0.2);
  const boxAt = (i: number) => lerp(W(9, 0), W(9, 5) - 0.15, i / 9);
  const gearAt = (i: number) => W(9, 5) + i * 0.05;
  const paintAt = (i: number) => lerp(W(10, 1), WE(10, 3), i / 9);
  const boxes = [...Array(10)].map((_, i) => pop(t, boxAt(i), 12));
  const base = 0.1;
  const fromBoxes = boxes.reduce((s, k) => s + Math.min(1, k) * 0.05, 0);
  const fromGears = [...Array(10)].reduce((s, _, i) => s + ramp(t, gearAt(i), 0.2) * 0.025, 0);
  const hungry = ramp(t, W(11, 0), WE(11, 9) - W(11, 0), INOUT);
  const fill = Math.min(0.92, base + fromBoxes + fromGears + hungry * 0.07 + ramp(t, W(11, 9), 0.3) * 0.0);
  const hot = ramp(t, W(11, 9), 0.2);
  const sh = shake(t, W(11, 9), 14, 0.5);
  const hTag = pop(t, W(11, 9), 9);
  return (
    <Scene a={a} b={b}>
      {/* memory bar */}
      <div style={{ position: "absolute", left: BAR.x + sh, top: BAR.y - 70, width: BAR.w, display: "flex", justifyContent: "space-between", alignItems: "flex-end", opacity: k15(barK) }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 48, color: memHot > 0.5 ? C.orange : C.white }}>Memory</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: hot > 0.5 ? C.orange : C.dim }}>{hot > 0.5 ? "almost full" : "in use"}</div>
      </div>
      <div style={{ position: "absolute", left: BAR.x + sh, top: BAR.y, width: BAR.w, height: BAR.h, borderRadius: 24, border: `5px solid ${hot > 0.5 ? C.orange : "rgba(245,241,232,.5)"}`, background: "#0A1226", overflow: "hidden", opacity: k15(barK), boxShadow: hot > 0 ? `0 0 ${50 * hot}px rgba(251,146,60,.5)` : undefined }}>
        <div style={{ position: "absolute", left: 6, top: 6, bottom: 6, width: (BAR.w - 22) * fill, borderRadius: 16, background: hot > 0.5 ? `linear-gradient(90deg, ${C.green}, ${C.orange})` : C.green, opacity: 0.9 }} />
        {[...Array(9)].map((_, i) => <div key={i} style={{ position: "absolute", left: 6 + ((BAR.w - 22) / 10) * (i + 1), top: 6, bottom: 6, width: 3, background: "rgba(10,18,38,.6)" }} />)}
      </div>
      {/* price tag */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", opacity: k15(price) * (1 - ramp(t, W(11, 0), 0.3)), scale: `${lerp(0.4, 1, price)}`, rotate: `${-4 * Math.min(1, price)}deg` }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: C.navy, background: memHot > 0.5 ? C.orange : C.white, padding: "8px 34px 8px 60px", borderRadius: "16px 50px 50px 16px", position: "relative", boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>
          <div style={{ position: "absolute", left: 22, top: "50%", marginTop: -11, width: 22, height: 22, borderRadius: 11, background: C.navy }} />
          price: {memHot > 0.5 ? "memory" : "…"}
        </div>
      </div>
      <Tag k={hTag} text="hungry" color={C.orange} y={230} size={72} />
      {/* process boxes with engines */}
      {boxes.map((k, i) => {
        if (k <= 0.001) return null;
        const p = GRID(i);
        const g = pop(t, gearAt(i), 11);
        const paint = ramp(t, paintAt(i), 0.4);
        return (
          <div key={i} style={{ position: "absolute", left: p.x + sh * 0.5, top: p.y, width: 164, height: 250, borderRadius: 18, background: "#0D1630", border: `4px solid ${hot > 0.5 ? C.orange : C.green}`, opacity: k15(k), scale: `${lerp(0.3, 1, Math.min(1.1, k))}`, boxShadow: `0 0 20px ${hot > 0.5 ? C.orange : C.green}44` }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 8, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 22, color: C.dim }}>{SITES[i]}</div>
            {g > 0 && (
              <div style={{ position: "absolute", left: 37, top: 40, opacity: k15(g), scale: `${lerp(0.3, 1, g)}` }}>
                <Gear size={90} rot={t * 140 * (i % 2 ? -1 : 1)} color={hot > 0.5 ? C.orange : C.green} />
              </div>
            )}
            {/* tiny painted page */}
            <div style={{ position: "absolute", left: 22, right: 22, top: 148, height: 86, borderRadius: 8, background: "rgba(245,241,232,.08)", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 8, top: 8, width: 104 * paint, height: 26, borderRadius: 5, background: SITE_COL[i], opacity: 0.6 }} />
              <div style={{ position: "absolute", left: 8, top: 44, width: 90 * ramp(t, paintAt(i) + 0.15, 0.3), height: 10, borderRadius: 5, background: "rgba(245,241,232,.5)" }} />
              <div style={{ position: "absolute", left: 8, top: 62, width: 70 * ramp(t, paintAt(i) + 0.25, 0.3), height: 10, borderRadius: 5, background: "rgba(245,241,232,.5)" }} />
            </div>
          </div>
        );
      })}
      <Tag k={pop(t, W(9, 5), 11) * (1 - ramp(t, W(10, 1) - 0.1, 0.2))} text="engine ×10" y={1290} size={44} />
      <Tag k={pop(t, W(10, 1), 11) * (1 - ramp(t, W(11, 0), 0.2))} text="draws pages" y={1290} size={44} />
    </Scene>
  );
};

// ---------- scene 6: ending ----------
const Ending: React.FC = () => {
  const t = useT();
  const a = LS(12);
  const z = lerp(1, 1.05, ramp(t, a, T.END - a, INOUT));
  const tabsK = pop(t, a, 12);
  const walls = ramp(t, W(12, 3), 0.25);
  const mem = ramp(t, W(12, 6), 0.4);
  const take = pop(t, W(12, 1), 11);
  const big = pop(t, W(12, 3), 10);
  return (
    <Scene a={a} b={T.END + 1} exit={false}>
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", opacity: k15(take), scale: `${lerp(0.6, 1, take)}` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: C.white, lineHeight: 1.1 }}>Your memory pays for</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, color: C.orange, lineHeight: 1.1, textShadow: "0 0 40px rgba(251,146,60,.5)", opacity: k15(big), scale: `${lerp(0.5, 1, big)}` }}>WALLS</div>
      </div>
      <div style={{ position: "absolute", inset: 0, scale: `${z}`, transformOrigin: "540px 900px" }}>
        {[0, 1, 2, 3].map((i) => {
          const x = 70 + i * 240;
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x, top: 640, width: 210, height: 440, borderRadius: 20, background: "#0D1630", border: `4px solid ${C.green}`, opacity: k15(pop(t, a + i * 0.08, 12)), overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 54, background: "#16244A", display: "flex", alignItems: "center", gap: 8, paddingLeft: 14 }}>
                  <div style={{ width: 16, height: 16, borderRadius: 5, background: SITE_COL[i] }} />
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: C.white }}>{SITES[i]}</div>
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 54, bottom: 0 }}><PageBody w={210} h={400} col={SITE_COL[i]} scroll={t * (40 + i * 10)} /></div>
              </div>
              {/* memory block under each tab */}
              <div style={{ position: "absolute", left: x + 20, top: 1110, width: 170 * mem, height: 46, borderRadius: 12, background: C.orange, opacity: 0.85 * k15(tabsK), boxShadow: "0 0 20px rgba(251,146,60,.4)" }} />
            </React.Fragment>
          );
        })}
        {[0, 1, 2].map((i) => (
          <div key={"w" + i} style={{ position: "absolute", left: 70 + 210 + i * 240 + 15 - 11, top: 600 - (1 - walls) * 700, width: 22, height: 520, borderRadius: 11, background: C.green, boxShadow: `0 0 30px ${C.green}`, opacity: walls > 0 ? 1 : 0 }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1172, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.orange, opacity: mem }}>memory per tab</div>
      </div>
    </Scene>
  );
};

// ---------- sound cues ----------
type Cue = [number, string, number];
const rowTicks: Cue[] = [...Array(11)].map((_, i) => [lerp(W(1, 1), W(1, 5) - 0.05, i / 10), "key", 0.3]);
const boxPops: Cue[] = [...Array(10)].map((_, i) => [lerp(W(9, 0), W(9, 5) - 0.15, i / 9), "pop", 0.3]);
const SFX: Cue[] = [
  [0, "pop", 0.6], [0.02, "riser", 0.3], [0.5, "tick", 0.35], [W(0, 3), "impact", 0.5], [W(0, 3) + 0.03, "error", 0.25], [W(0, 6), "whoosh", 0.45], [W(0, 9), "chime", 0.5], [W(0, 9) + 0.02, "pop", 0.45],
  [LS(1) - 0.2, "whoosh", 0.5], [W(1, 0), "enter", 0.4], ...rowTicks, [W(1, 5), "stamp", 0.55], [W(1, 5) + 0.05, "chime", 0.35],
  [LS(2) - 0.2, "whoosh", 0.5], [LS(2) + 0.05, "pop", 0.4], [W(2, 2), "click", 0.4], [W(2, 3), "click", 0.4], [W(2, 5), "whoosh", 0.45], [W(2, 6), "pop", 0.5],
  [W(3, 1), "riser", 0.25], [W(3, 1) + 0.2, "stamp", 0.6], [W(3, 1) + 0.22, "impact", 0.4], [W(3, 5), "tick", 0.3],
  [W(4, 1), "tick", 0.3], [W(4, 3), "error", 0.55], [W(4, 3) + 0.02, "impact", 0.45],
  [W(5, 3), "pop", 0.5], [W(5, 3) + 0.1, "chime", 0.35], [W(5, 4), "whoosh", 0.35], [W(5, 5), "impact", 0.3],
  [LS(6) - 0.2, "whoosh", 0.5], [LS(6), "enter", 0.35], [W(6, 2), "pop", 0.5], [W(6, 2) + 0.05, "error", 0.35], [W(6, 4), "impact", 0.55], [W(6, 4) + 0.05, "zap", 0.4],
  [W(7, 1), "click", 0.45], [W(7, 1) + 0.85, "click", 0.4], [W(7, 2), "pop", 0.35], [W(7, 4), "stamp", 0.55], [W(7, 4) + 0.15, "click", 0.5], [W(7, 4) + 0.2, "chime", 0.4],
  [LS(8) - 0.2, "whoosh", 0.5], [LS(8), "enter", 0.35], [W(8, 1), "pop", 0.5], [W(8, 3), "impact", 0.45], [W(8, 3) + 0.02, "chime", 0.3],
  ...boxPops, [W(9, 5), "vortex", 0.3], [W(9, 5) + 0.05, "zap", 0.35],
  [W(10, 1), "printer", 0.35], [W(10, 3), "pop", 0.4],
  [W(11, 0), "riser", 0.3], [W(11, 2), "tick", 0.3], [W(11, 6), "tick", 0.3], [W(11, 9), "error", 0.5], [W(11, 9) + 0.02, "impact", 0.5],
  [LS(12) - 0.2, "whoosh", 0.5], [W(12, 1), "pop", 0.45], [W(12, 3), "stamp", 0.55], [W(12, 3) + 0.05, "impact", 0.35], [W(12, 6), "chime", 0.45], [WE(12, 6) + 0.8, "tick", 0.35],
];

export const ChromeProcesses: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    <Background retro={0} />
    <Hook />
    <TaskMgr />
    <Split />
    <Sandbox />
    <Memory />
    <Ending />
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
