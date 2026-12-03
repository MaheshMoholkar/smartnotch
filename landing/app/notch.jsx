'use client';

import { useEffect, useState } from 'react';

const SCRIPT = 'Welcome back to the show. Today’s guest turned a weekend side project into a full-time company. Let’s hear how it happened.';
const CARDS = [
  ['The origin', 'What problem were you trying to solve when you started?'],
  ['First customers', 'How did you find your first ten paying users?'],
  ['The hard part', 'What almost made you quit, and what kept you going?'],
  ['Rapid fire', 'One tool, one book and one habit you’d recommend.'],
];
const NOTES = 'Episode notes\n\nGuest\nFounder, bootstrapped to profitability.\n\nFollow up on\nAsk about the pricing mistake.\nClip the story at 12:40 for Shorts.\n';
// PromptInk text + underline colours from Script.swift. The ink colours the whole script.
export const INKS = { White: '#f5f7fc', Gray: '#a1adbd', Cyan: '#7ae3f2', Yellow: '#ffd96e' };
const UNDERLINE = { White: '#f5f7fc', Gray: '#ccd9e8', Cyan: '#61def2', Yellow: '#ffcf52' };

const I = {
  pin: <path d="M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6zM12 14v7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  restart: <><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></>,
  prev: <path d="M7 5v14M18 5l-9 7 9 7z" fill="currentColor" />,
  next: <path d="M17 5v14M6 5l9 7-9 7z" fill="currentColor" />,
  play: <path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none" />,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
};
export const Icon = ({ n, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[n]}</svg>;

/** Interactive replica of the SmartNotch popup. */
export function Popup({ initialMode = 'Read', ink = 'White', size = 26, autoplay = true, compact = false, voice = false }) {
  const [mode, setMode] = useState(initialMode);
  const [word, setWord] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const [card, setCard] = useState(0);
  const [done, setDone] = useState([]);
  const [notes, setNotes] = useState(NOTES);
  const words = SCRIPT.split(' ');

  useEffect(() => {
    if (mode !== 'Read' || !playing) return;
    if (!voice) {
      const id = setInterval(() => setWord(w => (w + 1) % words.length), 330);
      return () => clearInterval(id);
    }
    const pause = /[,.]$/.test(words[word]);
    const id = setTimeout(() => setWord(w => (w + 1) % words.length), pause ? 620 : 210 + (word % 3) * 60);
    return () => clearTimeout(id);
  }, [mode, playing, words, voice, word]);

  const color = INKS[ink];
  return (
    <div className={`popup ${compact ? 'compact' : ''}`} onKeyDown={e => {
      if (mode !== 'Cards') return;
      if (e.key === 'ArrowRight') setCard(c => Math.min(3, c + 1));
      if (e.key === 'ArrowLeft') setCard(c => Math.max(0, c - 1));
    }}>
      <div className="popup-head">
        <div className="popup-brand"><span className="mini-icon" />SmartNotch</div>
        <div className="tabs" role="tablist">
          {['Read', 'Cards', 'Notes'].map(m => <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>)}
        </div>
        <div className="popup-tools"><span className="round"><Icon n="pin" s={15} /></span><span className="round"><Icon n="close" s={15} /></span></div>
      </div>

      <div className="popup-body">
        {mode === 'Read' && <p className="script" style={{ fontSize: size, color }}>
          {words.map((w, i) => <span key={i} onClick={() => setWord(i)}>
            {w}{i === word && <i style={{ background: UNDERLINE[ink] }} />}
          </span>)}
        </p>}
        {mode === 'Cards' && <div className="card" key={card}>
          <div className="card-top"><h4>{CARDS[card][0]}</h4>
            <button className={`tick ${done.includes(card) ? 'done' : ''}`} aria-label="Mark done" onClick={() => setDone(d => d.includes(card) ? d.filter(x => x !== card) : [...d, card])}>{done.includes(card) && <Icon n="check" s={16} />}</button></div>
          <p>{CARDS[card][1]}</p>
          <div className="card-notes"><span>NOTES</span><span>✎ Edit notes</span></div>
        </div>}
        {mode === 'Notes' && <textarea className="notes" value={notes} onChange={e => setNotes(e.target.value)} aria-label="Notes" spellCheck={false} />}
      </div>

      <div className="popup-foot">
        {mode === 'Read' && voice && <><span className="listening"><i />Listening</span>
          <div className={`wave ${/[,.]$/.test(words[word]) ? 'quiet' : ''}`} aria-hidden="true">{Array.from({ length: 22 }).map((_, i) => <b key={i} style={{ animationDelay: `${(i * 0.09) % 0.6}s` }} />)}</div>
          <span className="saved end"><Icon n="lock" s={14} />On-device</span></>}
        {mode === 'Read' && !voice && <><span /><div className="controls">
          <button className="round" aria-label="Restart" onClick={() => setWord(0)}><Icon n="restart" /></button>
          <button className="round" aria-label="Previous" onClick={() => setWord(w => Math.max(0, w - 7))}><Icon n="prev" s={15} /></button>
          <button className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(p => !p)}><Icon n={playing ? 'pause' : 'play'} s={22} /></button>
          <button className="round" aria-label="Next" onClick={() => setWord(w => Math.min(words.length - 1, w + 7))}><Icon n="next" s={15} /></button>
        </div><span /></>}
        {mode === 'Cards' && <><span /><div className="controls">
          <button className="round" aria-label="Previous card" onClick={() => setCard(c => Math.max(0, c - 1))}><Icon n="left" /></button>
          <span className="count">{card + 1} / 4</span>
          <button className="round" aria-label="Next card" onClick={() => setCard(c => Math.min(3, c + 1))}><Icon n="right" /></button>
        </div><span /></>}
        {mode === 'Notes' && <><span className="saved"><Icon n="lock" s={14} />Saved on this Mac</span><span className="done-btn"><Icon n="check" s={16} />Done</span><span /></>}
      </div>
    </div>
  );
}

/** Hero: a MacBook display edge. Hover (or tap) the notch to open the popup. */
export function NotchHero() {
  const [open, setOpen] = useState(false);
  const [hinted, setHinted] = useState(false);
  useEffect(() => { const t = setTimeout(() => { setOpen(true); setHinted(true); }, 1400); return () => clearTimeout(t); }, []);
  return (
    <div className="display" onMouseLeave={() => hinted && setOpen(false)}>
      <div className="menubar"><b>SmartNotch</b><span>File</span><span>Edit</span><span>Window</span><span className="clock">9:41</span></div>
      <button className="notch" aria-label="Open SmartNotch" onMouseEnter={() => setOpen(true)} onClick={() => setOpen(o => !o)}><span className="lens" /></button>
      <div className={`drop ${open ? 'open' : ''}`}><Popup /></div>
      <p className={`hover-hint ${open ? 'hide' : ''}`}>Hover the notch ↑</p>
    </div>
  );
}

/** Feature tabs with the popup locked to a mode. */
export function ModeShowcase() {
  const [mode, setMode] = useState('Read');
  const copy = {
    Read: ['A teleprompter by the lens', 'Your script scrolls right under the camera, with the current word underlined. Auto-scroll at 60–240 WPM, step through it by hand, or let it follow your voice.'],
    Cards: ['One question at a time', 'Decks of podcast questions, talking points or steps. Flip with the arrows, tick each one off, keep notes on every card.'],
    Notes: ['Catch it without leaving the call', 'Free-form notes that open from the notch. Type the action item, press Done and get back to the conversation.'],
    Voice: ['The script follows your voice', 'Turn on Voice mode and just talk. The underline keeps pace with what you say, using Apple’s on-device speech recognition in English (US), English (India) or Hindi. Audio never leaves your Mac.'],
  };
  return (
    <div className="showcase">
      <div className="showcase-tabs">
        {Object.keys(copy).map(m => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
          <b>{m}</b><span>{copy[m][0]}</span>
        </button>)}
      </div>
      <div className="showcase-stage">
        <div className="orb small" />
        <Popup key={mode} initialMode={mode === 'Voice' ? 'Read' : mode} voice={mode === 'Voice'} />
        <p className="showcase-copy">{copy[mode][1]}</p>
      </div>
    </div>
  );
}

/** Appearance controls driving a live popup. */
export function Appearance() {
  const [ink, setInk] = useState('White');
  const [size, setSize] = useState(26);
  return (
    <div className="appearance">
      <Popup ink={ink} size={size} compact />
      <div className="appearance-controls">
        <div className="swatches">{Object.entries(INKS).map(([n, c]) => <button key={n} className={ink === n ? 'on' : ''} onClick={() => setInk(n)}><span style={{ background: c }} />{n}</button>)}</div>
        <label className="slider">Text size <input type="range" min="18" max="36" value={size} onChange={e => setSize(+e.target.value)} /><b>{size} pt</b></label>
      </div>
    </div>
  );
}
