'use client';

import { useRef, useState } from 'react';

export default function Film() {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  return (
    <div className="film">
      <video ref={ref} src="/assets/smartnotch.mp4" poster="/assets/film-poster.jpg" preload="metadata" playsInline controls={started} />
      {!started && <button className="film-play" aria-label="Play the SmartNotch film" onClick={() => { setStarted(true); ref.current?.play(); }}>
        <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg>
        <span>Watch the film · 0:39</span>
      </button>}
    </div>
  );
}
