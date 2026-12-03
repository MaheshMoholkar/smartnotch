import downloads from './downloads.json';
import Film from './film';
import { Appearance, Icon, ModeShowcase, NotchHero } from './notch';

const mac = downloads.mac;

function Download({ big = false }) {
  return (
    <div className={`download ${big ? 'big' : ''}`}>
      <a className="cta" href={mac.file}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
        Download for Mac
      </a>
      <span className="req">Free · v{mac.version} · {mac.system} · Apple silicon</span>
    </div>
  );
}

const FAQ = [
  ['Is it really free?', 'Yes. No subscription, no account, no trial. Download it and use it.'],
  ['Which Macs does it run on?', `Apple silicon Macs on ${mac.system}. A notch isn’t required: on displays without one, a thin hover strip at the top edge opens the popup.`],
  ['macOS says it can’t open the app. What do I do?', 'Open SmartNotch.dmg and drag the app into Applications. This release isn’t notarized yet, so on first launch go to System Settings → Privacy & Security and choose Open Anyway.'],
  ['Where are my scripts and notes stored?', 'On your Mac. Everything saves automatically and works offline. Voice mode uses Apple’s on-device speech recognition: English (US), English (India) or Hindi (India).'],
  ['Will people see it when I share my screen?', 'It can appear in screen recordings and full-screen shares. Share a single window or tab and check what your audience sees before you go live.'],
  ['Can I bring my own text?', 'Import .txt or .md files into Read or Notes. Import a list into Cards and every non-empty line becomes a card. Export back to text any time.'],
  ['How do updates work?', 'SmartNotch checks for new versions and shows an Update button in the popup. You choose when to install.'],
];

export default function Home() {
  return (
    <>
      <header className="nav">
        <a href="#top" className="brand"><img src="/assets/icon.png" width="28" height="28" alt="" />SmartNotch</a>
        <nav><a href="#modes">Features</a><a href="#film">Film</a><a href="#faq">FAQ</a></nav>
        <a className="nav-cta" href={mac.file}>Download</a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="orb a" /><div className="orb b" />
          <NotchHero />
          <div className="hero-copy">
            <p className="kicker"><span className="dot" />Free for Mac</p>
            <h1>Your words,<br /><span className="grad">a glance away.</span></h1>
            <p className="lede">A teleprompter, question cards and notes that live under your MacBook’s notch. Right next to the camera, so you can keep eye contact.</p>
            <Download />
          </div>
        </section>

        <section className="strip" aria-label="Made for">
          {['Podcasts', 'Interviews', 'YouTube', 'Presentations', 'Meetings', 'Live streams'].map(t => <span key={t}>{t}</span>)}
        </section>

        <section className="section" id="modes">
          <p className="eyebrow">Read, Cards, Notes. Plus your voice.</p>
          <h2>Everything you need to say,<br /><span className="grad">right by the lens.</span></h2>
          <ModeShowcase />
        </section>

        <section className="section" id="film">
          <p className="eyebrow">39 seconds</p>
          <h2>See it in motion.</h2>
          <Film />
        </section>

        <section className="section">
          <p className="eyebrow">The little things</p>
          <h2>Small app. <span className="grad">Big difference.</span></h2>
          <div className="bento">
            <article className="tile wide">
              <div><h3>Make it yours.</h3><p>Text size from 18 to 36 pt, four colours, three widths and adjustable transparency. Each mode remembers its own look.</p></div>
              <Appearance />
            </article>
            <article className="tile voice">
              <div className="bars" aria-hidden="true">{Array.from({ length: 18 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.07}s` }} />)}</div>
              <h3>Follows your voice.</h3><p>Voice mode moves the script along as you speak, using Apple’s on-device recognition. Audio never leaves your Mac.</p>
            </article>
            <article className="tile keys">
              <div className="kbd" aria-hidden="true"><kbd>⌃</kbd><kbd>⌥</kbd><kbd className="hot">space</kbd></div>
              <h3>Never reach for the mouse.</h3><p>Play and pause from any app. <b>⌃⌥↑/↓</b> moves between paragraphs or cards. <b>⌃⌥P</b> shows or hides the popup.</p>
            </article>
            <article className="tile">
              <Icon n="lock" s={34} />
              <h3>Private by default.</h3><p>No account, no cloud. Your scripts, cards and notes save on this Mac and work offline.</p>
            </article>
            <article className="tile">
              <Icon n="pin" s={34} />
              <h3>There when you need it.</h3><p>Hover to open, pin to keep it open, move away to clear the view. Drag the grip to resize.</p>
            </article>
          </div>
        </section>

        <section className="section faq" id="faq">
          <p className="eyebrow">FAQ</p>
          <h2>Good questions.</h2>
          <div className="faq-list">
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}
          </div>
        </section>

        <section className="final">
          <div className="orb c" />
          <img src="/assets/icon.png" width="96" height="96" alt="" />
          <h2>Say it like <span className="grad">you mean it.</span></h2>
          <Download big />
        </section>
      </main>

      <footer className="foot">
        <span>© {new Date().getFullYear()} SmartNotch</span>
        <a href="https://github.com/MaheshMoholkar/smartnotch">GitHub</a>
        <a href="https://github.com/MaheshMoholkar/smartnotch/releases">Release notes</a>
      </footer>
    </>
  );
}
