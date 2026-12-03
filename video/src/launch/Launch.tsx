import React from 'react';
import {AbsoluteFill, Sequence, Img, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {C, font, io, clamp, lerp, Popup, ReadFooter, Script, Notch, Orb, Icon, INK, type InkName} from './ui';

// SmartNotch launch film. 120 bpm → one beat = 15 frames, one bar = 60 frames.
// Every visual is generated here; no screen recordings.

/* ───────── shared bits ───────── */
const Words = ({text, size = 64, color = '#fff', delay = 0, accent = [], weight = 600, stagger = 3}: {text: string; size?: number; color?: string; delay?: number; accent?: string[]; weight?: number; stagger?: number}) => {
  const f = useCurrentFrame() - delay;
  return <div style={{fontFamily: font, fontSize: size, fontWeight: weight, letterSpacing: -size * .035, color, textAlign: 'center', lineHeight: 1.08}}>
    {text.split(' ').map((w, i) => <span key={i} style={{display: 'inline-block', marginRight: size * .22,
      opacity: lerp(f, [i * stagger, i * stagger + 8], [0, 1]), filter: `blur(${lerp(f, [i * stagger, i * stagger + 10], [12, 0])}px)`,
      translate: `0 ${lerp(f, [i * stagger, i * stagger + 12], [size * .35, 0])}px`,
      ...(accent.includes(w) ? {background: color === C.ink ? 'linear-gradient(90deg,#0B9C7C,#0A7FA0)' : `linear-gradient(90deg,${C.accent},${C.cyan})`, WebkitBackgroundClip: 'text', color: 'transparent'} : {})}}>{w}</span>)}
  </div>;
};
const Center = ({children, style}: {children: React.ReactNode; style?: React.CSSProperties}) => <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', ...style}}>{children}</AbsoluteFill>;
const Scene = ({bg, dur, children}: {bg: string; dur: number; children: React.ReactNode}) => {
  const f = useCurrentFrame();
  const a = Math.min(lerp(f, [0, 7], [0, 1]), interpolate(f, [dur - 5, dur], [1, 0], clamp));
  return <AbsoluteFill style={{background: bg, overflow: 'hidden'}}><AbsoluteFill style={{opacity: a, filter: `blur(${(1 - a) * 14}px)`, scale: String(1 + (1 - a) * .04)}}>{children}</AbsoluteFill></AbsoluteFill>;
};
const Chip = ({label, dark = true, delay = 4}: {label: string; dark?: boolean; delay?: number}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', top: 64, left: 72, display: 'flex', alignItems: 'center', gap: 12, fontFamily: font, fontSize: 26, fontWeight: 600, color: dark ? '#fff' : C.ink, opacity: lerp(f, [delay, delay + 10], [0, 1])}}>
    <div style={{width: 10, height: 10, borderRadius: 10, background: C.accent, boxShadow: `0 0 16px ${C.accent}`}}/>{label}
  </div>;
};
const Caption = ({text, dark = true, delay = 10, accent = []}: {text: string; dark?: boolean; delay?: number; accent?: string[]}) =>
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 84}}><Words text={text} size={46} color={dark ? '#F2F5F3' : C.ink} delay={delay} weight={600} accent={accent}/></div>;
const useSpring = (delay: number, damping = 16) => {const f = useCurrentFrame(); const {fps} = useVideoConfig(); return spring({frame: f - delay, fps, config: {damping, mass: .8}});};

/* ───────── scenes ───────── */
const Intro = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <Orb x={lerp(f, [0, 60], [2150, 1640])} y={170} r={230} blur={4}/>
    <Orb x={lerp(f, [0, 60], [-260, 230])} y={930} r={280} blur={4} from="#9DF5DA" to="#0E6B5C"/>
    <Center><Words text="Introducing" size={42} weight={500} delay={6}/></Center>
  </AbsoluteFill>;
};
const Title = () => {
  const f = useCurrentFrame();
  const s = useSpring(0, 14);
  return <AbsoluteFill>
    <Orb x={960} y={540} r={lerp(f, [0, 60], [260, 760])} blur={60} opacity={.55} to="#0B3F37"/>
    <Center>
      <div style={{fontFamily: font, fontSize: 260, fontWeight: 700, letterSpacing: -14, lineHeight: 1, scale: String(.85 + .15 * s), opacity: s,
        background: `linear-gradient(180deg,#FFFFFF 10%,${C.accent} 60%,#1E9C86)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>SmartNotch</div>
    </Center>
  </AbsoluteFill>;
};
const Hover = () => {
  const f = useCurrentFrame();
  const open = useSpring(42, 15);
  const cam = lerp(f, [0, 110], [1.45, 1.2]);
  return <AbsoluteFill style={{background: `linear-gradient(180deg,#EAF1EE,${C.paper})`}}>
    <AbsoluteFill style={{scale: String(cam), transformOrigin: '50% 0%'}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 34, background: '#ffffff90', borderBottom: '1px solid #0000000d', fontFamily: font, fontSize: 15, display: 'flex', alignItems: 'center', padding: '0 24px', gap: 22, color: '#333'}}><b></b><b>SmartNotch</b><span>File</span><span>Edit</span><span>Window</span><span style={{marginLeft: 'auto'}}>Wed 9:41</span></div>
      <div style={{position: 'absolute', left: 795, top: 0}}><Notch/></div>
      <div style={{position: 'absolute', left: 510, top: 76, transformOrigin: '50% 0%', scale: String(.6 + .4 * open), opacity: open, translate: `0 ${(1 - open) * -60}px`}}>
        <Popup mode="Read" footer={<ReadFooter playing={false}/>}><Script text="Welcome back to the show. Today’s guest turned a weekend side project into a full-time company." active={0}/></Popup>
      </div>
      <div style={{position: 'absolute', zIndex: 4, left: lerp(f, [4, 38], [1300, 980]), top: lerp(f, [4, 38], [720, 30]), filter: 'drop-shadow(0 3px 4px #0005)'}}><Icon name="cursor" size={44}/></div>
    </AbsoluteFill>
    <Caption text="Hover the notch. It's right there." dark={false} delay={52} accent={["there."]}/>
  </AbsoluteFill>;
};
const READ = 'Welcome back to the show. Today’s guest turned a weekend side project into a full-time company. Let’s hear how it happened.';
const Read = () => {
  const f = useCurrentFrame();
  const z = lerp(f, [0, 20, 90, 118], [2.2, 2.2, 2.2, 1.05]);
  const px = lerp(f, [0, 90], [330, -330]);
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 0%,#12332C,${C.ink} 60%)`}}>
    <Center><div style={{scale: String(z), translate: `${px * (z > 1.6 ? 1 : (z - 1.05) / .55)}px 0`}}>
      <Popup mode="Read" footer={<ReadFooter/>} glow={.4}><Script text={READ} active={Math.min(20, Math.floor(f / 5))}/></Popup>
    </div></Center>
    <Chip label="Read"/>
  </AbsoluteFill>;
};
const Lens = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <Center><div style={{width: lerp(f, [0, 50], [14, 120]), height: lerp(f, [0, 50], [14, 120]), borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#3d7f9a,#06141b 70%)', boxShadow: `0 0 0 ${lerp(f, [0, 50], [3, 14])}px #151515, 0 0 80px ${C.accent}33`, marginBottom: 70}}/>
      <Words text="Keep your eyes on the lens." size={72} accent={['lens.']} delay={10}/></Center>
  </AbsoluteFill>;
};
const CARDS: [string, string][] = [
  ['The origin', 'What problem were you trying to solve when you started?'],
  ['First customers', 'How did you find your first ten paying users?'],
  ['The hard part', 'What almost made you quit, and what kept you going?'],
  ['Rapid fire', 'One tool, one book and one habit you’d recommend.'],
];
const Cards = () => {
  const f = useCurrentFrame();
  const idx = Math.min(3, Math.floor(Math.max(0, f - 10) / 26));
  const local = Math.max(0, f - 10) - idx * 26;
  const slide = idx === 0 && f < 10 ? 0 : lerp(local, [0, 10], [40, 0]);
  const op = idx === 0 && f < 10 ? 1 : lerp(local, [0, 8], [0, 1]);
  return <AbsoluteFill style={{background: C.paper}}>
    <Center style={{paddingBottom: 90}}><div style={{scale: String(lerp(f, [0, 110], [1.25, 1.12]))}}>
      <Popup mode="Cards" width={860} footer={
        <div style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', color: '#9AA39E'}}><Icon name="gear"/>
          <div style={{display: 'flex', gap: 14, alignItems: 'center'}}><div style={{width: 46, height: 46, borderRadius: 46, display: 'grid', placeItems: 'center', background: '#ffffff0d'}}><Icon name="left" size={20}/></div>
            <div style={{fontSize: 22, color: '#D6DDD9', minWidth: 70, textAlign: 'center', fontVariantNumeric: 'tabular-nums'}}>{idx + 1} / 4</div>
            <div style={{width: 46, height: 46, borderRadius: 46, display: 'grid', placeItems: 'center', background: (local < 6 && f > 10) ? '#ffffff30' : '#ffffff0d'}}><Icon name="right" size={20}/></div></div>
          <div style={{justifySelf: 'end'}}><Icon name="list"/></div></div>}>
        <div style={{minHeight: 210, opacity: op, translate: `${slide}px 0`}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}><div style={{fontSize: 38, fontWeight: 650, letterSpacing: -1}}>{CARDS[idx][0]}</div><div style={{width: 28, height: 28, borderRadius: 28, border: '2px solid #6d7671'}}/></div>
          <div style={{fontSize: 28, color: '#BFC8C3', marginTop: 14, lineHeight: 1.4}}>{CARDS[idx][1]}</div>
          <div style={{marginTop: 34, paddingTop: 16, borderTop: '1px solid #ffffff14', display: 'flex', justifyContent: 'space-between', fontSize: 16, letterSpacing: 1.2, color: '#7E8883'}}><span>NOTES</span><span>✎ Edit notes</span></div>
        </div>
      </Popup></div></Center>
    <Chip label="Cards" dark={false}/>
    <Caption text="Podcast questions. One card at a time." dark={false} delay={8} accent={['One', 'card', 'at', 'a', 'time.']}/>
  </AbsoluteFill>;
};
const Done = () => {
  const f = useCurrentFrame();
  const fill = useSpring(14, 12);
  const draw = lerp(f, [18, 30], [0, 1]);
  return <AbsoluteFill>
    <Center>
      <div style={{width: 230, height: 230, borderRadius: '50%', border: `8px solid ${fill > .5 ? C.accent : '#555'}`, background: `${C.accent}`, display: 'grid', placeItems: 'center', boxShadow: `0 0 ${120 * fill}px ${C.accent}66`, backgroundClip: 'padding-box', position: 'relative'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: C.ink, scale: String(1 - fill)}}/>
        <svg width="130" height="130" viewBox="0 0 24 24" style={{position: 'relative'}}><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#06231A" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={22} strokeDashoffset={22 * (1 - draw)}/></svg>
      </div>
      <div style={{marginTop: 60}}><Words text="Asked. Next." size={64} delay={20} accent={['Next.']}/></div>
    </Center>
  </AbsoluteFill>;
};
const NOTE_BASE = 'Episode notes\n\nGuest\nFounder, bootstrapped to profitability.\n\nFollow up on\n';
const NOTE_TYPE = 'Ask about the pricing mistake.\nClip the story at 12:40 for Shorts.';
const Notes = () => {
  const f = useCurrentFrame();
  const n = Math.min(NOTE_TYPE.length, Math.max(0, Math.floor((f - 8) * .62)));
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 100%,#0F2E27,${C.ink} 65%)`}}>
    <Center style={{paddingBottom: 70}}><div style={{scale: String(lerp(f, [0, 110], [1.35, 1.15])), translate: `0 ${lerp(f, [0, 110], [60, 0])}px`}}>
      <Popup mode="Notes" width={860} footer={<div style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', color: '#9AA39E', alignItems: 'center'}}><div style={{display: 'flex', gap: 8, alignItems: 'center', fontSize: 16}}><Icon name="lock" size={18}/>Saved on this Mac</div><div style={{color: C.accent, display: 'flex', gap: 6, alignItems: 'center', fontSize: 19, fontWeight: 600}}><Icon name="check" size={20} color={C.accent}/>Done</div><div/></div>}>
        <div style={{whiteSpace: 'pre-wrap', fontSize: 27, lineHeight: 1.5, color: '#E4EAE6', minHeight: 330}}>
          {NOTE_BASE.split('\n').map((l, i, all) => <React.Fragment key={i}><span style={['Episode notes', 'Guest', 'Follow up on'].includes(l) ? {fontWeight: 700, color: '#fff'} : undefined}>{l}</span>{i < all.length - 1 ? '\n' : ''}</React.Fragment>)}<span style={{color: '#fff'}}>{NOTE_TYPE.slice(0, n)}</span><span style={{color: C.accent, opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>▍</span>
        </div>
      </Popup></div></Center>
    <Chip label="Notes"/>
    <Caption text="Catch the thought. Keep going." delay={14} accent={['Keep', 'going.']}/>
  </AbsoluteFill>;
};
// Word onsets in a natural speaking rhythm: ~4 frames a word, longer after commas and full stops.
const SPOKEN = READ.split(' ');
const ONSETS = SPOKEN.reduce<number[]>((a, w, i) => [...a, i === 0 ? 0 : a[i - 1] + 4 + (/[,.]$/.test(SPOKEN[i - 1]) ? 6 : 0) + (i % 3 === 0 ? 1 : 0)], []);
const Voice = () => {
  const f = useCurrentFrame();
  const active = f < 12 ? 0 : f < 22 ? 1 : 2;                       // Auto-scroll → Manual → Voice
  const pop = useSpring(30, 15);                                     // popup arrives
  const t = f - 44;                                                  // speaking starts
  const word = Math.max(0, ONSETS.filter(o => o <= t).length - 1);
  const talking = t >= 0 && t < ONSETS[ONSETS.length - 1] + 8 && !ONSETS.some((o, i) => i > 0 && /[,.]$/.test(SPOKEN[i - 1]) && t > o - 6 && t < o);
  const level = talking ? 1 : .12;
  const langs = lerp(f, [112, 124], [0, 1]);
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 10%,#E9FFF7,${C.accent} 50%,#2BB59A)`}}>
    <Chip label="Voice" dark={false}/>
    <div style={{position: 'absolute', top: lerp(f, [26, 42], [470, 120]), left: 0, right: 0, display: 'flex', justifyContent: 'center', scale: String(lerp(f, [26, 42], [1, .8]))}}>
      <div style={{display: 'flex', gap: 14, padding: 8, borderRadius: 60, background: '#ffffff55', border: '1px solid #ffffff90'}}>
        {['Auto-scroll', 'Manual', 'Voice'].map((l, i) => <div key={l} style={{fontFamily: font, fontSize: 36, fontWeight: 600, padding: '16px 34px', borderRadius: 50, background: active === i ? C.ink : 'transparent', color: active === i ? C.accent : '#0E3A30', display: 'flex', alignItems: 'center', gap: 12}}>{l === 'Voice' && <Icon name="mic" size={30}/>}{l}</div>)}
      </div>
    </div>
    <div style={{position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: pop, translate: `0 ${(1 - pop) * 120}px`}}>
      <Popup mode="Read" width={1000} footer={
        <div style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', color: '#9AA39E', fontFamily: font}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, color: '#E6ECE8'}}>
            <div style={{width: 12, height: 12, borderRadius: 12, background: '#FF5A5F', boxShadow: `0 0 ${10 + 8 * Math.sin(f * .3)}px #FF5A5F`}}/>Listening
          </div>
          <div style={{display: 'flex', gap: 5, alignItems: 'center', height: 50}}>
            {Array.from({length: 24}).map((_, i) => <div key={i} style={{width: 6, borderRadius: 4, background: C.accent, height: 6 + Math.abs(Math.sin(f * .55 + i * .9) * Math.sin(i * 1.3 + f * .12)) * 42 * level}}/>)}
          </div>
          <div style={{justifySelf: 'end', display: 'flex', alignItems: 'center', gap: 8, fontSize: 17}}><Icon name="lock" size={17}/>On-device</div>
        </div>}>
        <Script text={READ} active={t < 0 ? 0 : word} size={40}/>
      </Popup>
    </div>
    <div style={{position: 'absolute', bottom: 150, left: 0, right: 0}}><Words text="Speak. The script follows you." size={48} color={C.ink} delay={50}/></div>
    <div style={{position: 'absolute', bottom: 80, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14, opacity: langs, translate: `0 ${(1 - langs) * 14}px`}}>
      {['English (US)', 'English (India)', 'Hindi'].map(l => <div key={l} style={{fontFamily: font, fontSize: 24, fontWeight: 600, padding: '10px 22px', borderRadius: 30, background: '#ffffff66', color: '#0E3A30'}}>{l}</div>)}
    </div>
  </AbsoluteFill>;
};
const INKS: InkName[] = ['White', 'Gray', 'Cyan', 'Yellow'];
const Yours = () => {
  const f = useCurrentFrame();
  const ink = Math.min(3, Math.floor(f / 15));
  const w = interpolate(f, [0, 45, 60, 89], [900, 900, 700, 1040], io);
  return <AbsoluteFill style={{background: C.ink}}>
    <Center style={{paddingBottom: 110}}>
      <Popup mode="Read" width={w} footer={<ReadFooter/>}><Script text="Welcome back to the show." active={2} size={48} ink={INKS[ink]}/></Popup>
      <div style={{display: 'flex', gap: 18, marginTop: 42}}>{INKS.map((n, i) => { const c = INK[n][0]; return <div key={n} style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: font, fontSize: 22, color: i === ink ? '#fff' : '#77807B', padding: '10px 18px', borderRadius: 30, border: `1.5px solid ${i === ink ? c : '#ffffff1a'}`}}><div style={{width: 18, height: 18, borderRadius: 18, background: c}}/>{n}</div>; })}</div>
    </Center>
    <Caption text="Your size. Your colour. Your width." delay={6} accent={['Your']}/>
  </AbsoluteFill>;
};
const Key = ({label, wide = false, at}: {label: string; wide?: boolean; at: number}) => {
  const f = useCurrentFrame();
  const down = f >= at && f < at + 22;
  const appear = lerp(f, [at - 12, at - 4], [0, 1]);
  return <div style={{width: wide ? 330 : 150, height: 150, borderRadius: 30, background: down ? '#E3E8E5' : '#fff', boxShadow: down ? '0 2px 0 #c9d0cc, inset 0 2px 6px #0001' : '0 10px 0 #cdd4d0, 0 20px 40px #0002', translate: `0 ${down ? 8 : 0}px`, display: 'grid', placeItems: 'center', fontFamily: font, fontSize: 56, fontWeight: 500, color: C.ink, opacity: appear}}>{label}</div>;
};
const Shortcut = () => <AbsoluteFill style={{background: C.paper}}>
  <Center><div style={{display: 'flex', gap: 26}}><Key label="⌃" at={10}/><Key label="⌥" at={18}/><Key label="space" wide at={26}/></div>
    <div style={{marginTop: 70}}><Words text="Play. Pause. Next. From any app." size={52} color={C.ink} delay={30}/></div></Center>
</AbsoluteFill>;
const Free = () => {
  const f = useCurrentFrame();
  const s = useSpring(0, 13);
  return <AbsoluteFill>
    <Orb x={lerp(f, [0, 60], [150, 280])} y={150} r={200} blur={6}/>
    <Orb x={lerp(f, [0, 60], [1820, 1700])} y={960} r={240} blur={6} from="#9DF5DA" to="#0E6B5C"/>
    <Center>
      <div style={{fontFamily: font, fontSize: 280, fontWeight: 700, letterSpacing: -14, lineHeight: 1, scale: String(.8 + .2 * s), opacity: s, background: `linear-gradient(180deg,#fff 15%,${C.accent} 70%,#1E9C86)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>Free.</div>
      <div style={{marginTop: 30}}><Words text="For Mac. No subscription. No account." size={44} weight={500} color="#C9D3CE" delay={12}/></div>
    </Center>
  </AbsoluteFill>;
};
const End = () => {
  const f = useCurrentFrame();
  const up = (a: number) => ({opacity: lerp(f, [a, a + 10], [0, 1]), translate: `0 ${lerp(f, [a, a + 14], [18, 0])}px`});
  return <Center>
    <Img src={staticFile('icon.png')} style={{width: 150, height: 150, borderRadius: 34, ...up(0)}}/>
    <div style={{fontFamily: font, fontSize: 96, fontWeight: 700, letterSpacing: -4, color: '#fff', marginTop: 28, ...up(5)}}>SmartNotch</div>
    <div style={{fontFamily: font, fontSize: 34, color: '#9AA39E', marginTop: 6, ...up(10)}}>Your words, a glance away.</div>
    <div style={{marginTop: 44, padding: '18px 42px', borderRadius: 60, background: C.accent, color: '#06231A', fontFamily: font, fontSize: 38, fontWeight: 650, ...up(18)}}>smartnotch.vercel.app</div>
  </Center>;
};

/* ───────── timeline ───────── */
const timeline: [string, number, string, React.FC][] = [
  ['Introducing', 60, C.ink, Intro],
  ['Title', 60, C.ink, Title],
  ['Hover the notch', 120, C.paper, Hover],
  ['Read', 120, C.ink, Read],
  ['Eyes on the lens', 60, C.ink, Lens],
  ['Cards', 120, C.paper, Cards],
  ['Asked. Next.', 60, C.ink, Done],
  ['Notes', 120, C.ink, Notes],
  ['Voice', 150, C.accent, Voice],
  ['Make it yours', 90, C.ink, Yours],
  ['Shortcut', 60, C.paper, Shortcut],
  ['Free', 60, C.ink, Free],
  ['End card', 90, C.ink, End],
];
export const SCENES = timeline.reduce<{name: string; from: number; dur: number}[]>((a, [name, dur]) => [...a, {name, dur, from: a.length ? a[a.length - 1].from + a[a.length - 1].dur : 0}], []);
export const LAUNCH_FRAMES = SCENES[SCENES.length - 1].from + SCENES[SCENES.length - 1].dur;

export const Launch = () => <AbsoluteFill style={{background: C.ink}}>
  {timeline.map(([name, dur, bg, El], i) => <Sequence key={name} name={name} from={SCENES[i].from} durationInFrames={dur}><Scene bg={bg} dur={dur}><El/></Scene></Sequence>)}
</AbsoluteFill>;
