'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import downloads from './downloads.json';

const mac = downloads.mac;
// Deep link to System Settings → Privacy & Security (macOS 13+). Browsers ask before opening it.
const PRIVACY = 'x-apple.systempreferences:com.apple.settings.PrivacySecurity.extension';
const Guide = createContext(() => {});

const Arrow = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>;

/** Wraps the page so every Download link can open the install guide. */
export function InstallGuide({ children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);
  return (
    <Guide.Provider value={() => setOpen(true)}>
      {children}
      {open && <div className="guide-back" onClick={() => setOpen(false)}>
        <div className="guide" role="dialog" aria-modal="true" aria-labelledby="guide-title" onClick={e => e.stopPropagation()}>
          <button className="guide-x" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
          <p className="guide-kicker"><span className="dot" />SmartNotch {mac.version} for Mac</p>
          <h3 id="guide-title">Three steps to install</h3>
          <p className="guide-lede">SmartNotch isn’t notarized by Apple yet, so macOS asks you to approve it once. After that it opens normally.</p>
          <ol className="steps">
            <li>
              <b>Drag it into Applications</b>
              <span>Open <code>SmartNotch.dmg</code> from Downloads and drag the icon onto the Applications folder.</span>
              <div className="mock drag"><img src="/assets/icon.png" width="40" height="40" alt="" /><i>→</i><span className="folder" /></div>
            </li>
            <li>
              <b>Open it, then click Done</b>
              <span>macOS says it can’t verify SmartNotch. That’s expected. Click <em>Done</em>, not Move to Trash.</span>
              <div className="mock alert">
                <img src="/assets/icon.png" width="34" height="34" alt="" />
                <p><b>“SmartNotch” Not Opened</b>Apple could not verify “SmartNotch” is free of malware…</p>
                <div><span className="hl">Done</span><span>Move to Trash</span></div>
              </div>
            </li>
            <li>
              <b>Click Open Anyway</b>
              <span>Go to System Settings → Privacy &amp; Security, scroll to Security and click <em>Open Anyway</em>. Confirm with Touch ID or your password.</span>
              <div className="mock settings">
                <p>“SmartNotch” was blocked to protect your Mac.</p>
                <span className="hl">Open Anyway</span>
              </div>
              <a className="guide-link" href={PRIVACY}>Open Privacy &amp; Security ↗</a>
            </li>
          </ol>
          <p className="guide-foot">Download didn’t start? <a href={mac.file}>Try again</a>. Updates install from inside the app, so you only do this once.</p>
        </div>
      </div>}
    </Guide.Provider>
  );
}

/** Starts the download (the link still works without JavaScript) and shows the guide. */
export function DownloadLink({ className, children }) {
  const show = useContext(Guide);
  return <a className={className} href={mac.file} onClick={() => setTimeout(show, 150)}>{children}</a>;
}

export function Download({ big = false }) {
  const show = useContext(Guide);
  return (
    <div className={`download ${big ? 'big' : ''}`}>
      <DownloadLink className="cta"><Arrow />Download for Mac</DownloadLink>
      <span className="req">Free · v{mac.version} · {mac.system} · Apple silicon · <button className="req-help" onClick={show}>Install help</button></span>
    </div>
  );
}
