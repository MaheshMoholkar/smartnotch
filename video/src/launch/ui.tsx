import React from 'react';
import {interpolate, Easing} from 'remotion';

// Colours taken from the app source (Views.swift / Script.swift).
export const C = {
  accent: '#66E8C2',      // accent  rgb(0.40,0.91,0.76)
  panel: '#1F1F1F',       // editorBackground rgb(0.122)
  cyan: '#7AE3F2',        // PromptInk.cyan
  white: '#F5F7FC',       // PromptInk.white (default shown in the film)
  ink: '#08090A',
  paper: '#F6F7F5',
  soft: '#9AA39E',
};
export const font = '"SF Pro Display", -apple-system, system-ui, "Helvetica Neue", sans-serif';
export const ease = Easing.bezier(.22, 1, .36, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const io = {...clamp, easing: ease} as const;
// PromptInk text + underline colours (Script.swift rgb / underlineRGB)
export const INK = {
  White: ['#F5F7FC', '#F5F7FC'], Gray: ['#A1ADBD', '#CCD9E8'], Cyan: ['#7AE3F2', '#61DEF2'], Yellow: ['#FFD96E', '#FFCF52'],
} as const;
export type InkName = keyof typeof INK;
export const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, io);

type IconName = 'gear' | 'pin' | 'edit' | 'close' | 'restart' | 'prev' | 'play' | 'pause' | 'next' | 'list' | 'check' | 'left' | 'right' | 'lock' | 'mic' | 'cursor';
const paths: Record<IconName, React.ReactNode> = {
  gear: <><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></>,
  pin: <path d="M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6zM12 14v7"/>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></>,
  close: <path d="M6 6l12 12M18 6L6 18"/>,
  restart: <><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></>,
  prev: <path d="M7 5v14M18 5l-9 7 9 7z" fill="currentColor"/>,
  play: <path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>,
  pause: <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>,
  next: <path d="M17 5v14M6 5l9 7-9 7z" fill="currentColor"/>,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5"/>,
  left: <path d="M15 5l-7 7 7 7"/>,
  right: <path d="M9 5l7 7-7 7"/>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></>,
  cursor: <path d="M5 3l14 7.5-6.2 1.7L10 19z" fill="#fff" stroke="#000" strokeWidth={1.4}/>,
};
export const Icon = ({name, size = 22, color = 'currentColor', style}: {name: IconName; size?: number; color?: string; style?: React.CSSProperties}) =>
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" style={{color, display: 'block', ...style}}>{paths[name]}</svg>;

const Round = ({children, size = 46, bg = '#ffffff0d', color = '#C9D1CC'}: {children: React.ReactNode; size?: number; bg?: string; color?: string}) =>
  <div style={{width: size, height: size, borderRadius: size, background: bg, color, display: 'grid', placeItems: 'center'}}>{children}</div>;

export type Mode = 'Read' | 'Cards' | 'Notes';

/** The SmartNotch floating popup, drawn to match the real app. */
export const Popup = ({mode, width = 900, children, footer, glow = 0}: {mode: Mode; width?: number; children: React.ReactNode; footer?: React.ReactNode; glow?: number}) =>
  <div style={{width, background: C.panel, borderRadius: 30, padding: '20px 24px 18px', boxSizing: 'border-box', fontFamily: font, color: '#EEF2EF', border: '1px solid #ffffff14',
    boxShadow: `0 40px 90px #0007, 0 0 ${120 * glow}px ${C.accent}${Math.round(glow * 60).toString(16).padStart(2, '0')}`}}>
    <div style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 600, letterSpacing: -.3}}>
        <div style={{width: 26, height: 26, borderRadius: 7, background: '#F4F4F1', position: 'relative', overflow: 'hidden'}}><div style={{position: 'absolute', left: 6, right: 6, top: 0, height: 9, background: '#111', borderRadius: '0 0 4px 4px'}}/><div style={{position: 'absolute', left: 8, right: 8, top: 13, height: 2.5, borderRadius: 2, background: C.accent}}/></div>
        SmartNotch
      </div>
      <div style={{display: 'flex', gap: 3, padding: 4, borderRadius: 30, background: '#ffffff08'}}>
        {(['Read', 'Cards', 'Notes'] as Mode[]).map(m => <div key={m} style={{padding: '9px 22px', borderRadius: 24, fontSize: 18, fontWeight: 600, background: m === mode ? '#ffffff1a' : 'transparent', color: m === mode ? '#fff' : '#8E9792'}}>{m}</div>)}
      </div>
      <div style={{display: 'flex', justifyContent: 'flex-end', gap: 8}}><Round size={40}><Icon name="pin" size={18}/></Round><Round size={40}><Icon name="close" size={18}/></Round></div>
    </div>
    <div style={{padding: '24px 8px 18px'}}>{children}</div>
    {footer}
  </div>;

export const ReadFooter = ({playing = true, press = 0}: {playing?: boolean; press?: number}) =>
  <div style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', color: '#9AA39E'}}>
    <Icon name="gear" size={22}/>
    <div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
      <Round><Icon name="restart" size={20}/></Round><Round><Icon name="prev" size={18}/></Round>
      <div style={{scale: 1 - press * .12}}><Round size={60} bg={C.accent} color="#0C2A20"><Icon name={playing ? 'pause' : 'play'} size={26}/></Round></div>
      <Round><Icon name="next" size={18}/></Round>
    </div>
    <div style={{justifySelf: 'end'}}><Icon name="list" size={22}/></div>
  </div>;

/** Teleprompter text with the app's colour-matched underline on the active word. */
export const Script = ({text, active, size = 40, ink = 'White'}: {text: string; active: number; size?: number; ink?: InkName}) =>
  <div style={{fontSize: size, fontWeight: 500, lineHeight: 1.55, letterSpacing: -size * .02}}>
    {text.split(' ').map((w, i) => <span key={i} style={{position: 'relative', display: 'inline-block', marginRight: size * .26, color: INK[ink][0]}}>
      {w}{i === active && <span style={{position: 'absolute', left: 0, right: 0, bottom: size * .08, height: Math.max(3, size * .07), borderRadius: 4, background: INK[ink][1]}}/>}
    </span>)}
  </div>;

/** A MacBook display edge with the camera notch. */
export const Notch = ({width = 330, height = 64}: {width?: number; height?: number}) =>
  <div style={{width, height, background: '#000', borderRadius: `0 0 ${height * .42}px ${height * .42}px`, display: 'grid', placeItems: 'center', position: 'relative'}}>
    <div style={{width: height * .2, height: height * .2, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#2a4a5a,#0b1318 70%)', boxShadow: '0 0 0 2px #111'}}/>
  </div>;

/** Soft gradient orb, the film's recurring motif. */
export const Orb = ({x, y, r, from = C.accent, to = '#1E7BFF', blur = 30, opacity = 1}: {x: number; y: number; r: number; from?: string; to?: string; blur?: number; opacity?: number}) =>
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity,
    background: `radial-gradient(circle at 32% 30%, #ffffff 0%, ${from} 22%, ${to} 75%, ${to}00 100%)`, filter: `blur(${blur}px)`}}/>;
