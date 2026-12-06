/** Static, original illustration of a bowled wicket. Shown before 3D loads and when it can't run. */
export function WicketIllustration({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 800 600" role="img" aria-label="Illustration: a cricket ball hits the stumps and the bails fly off">
      <defs>
        <radialGradient id="wi-glow" cx="50%" cy="38%" r="60%">
          <stop offset="0" stopColor="#16294a" />
          <stop offset="1" stopColor="#021028" />
        </radialGradient>
        <linearGradient id="wi-pitch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f7a4f" />
          <stop offset="1" stopColor="#cdb27b" />
        </linearGradient>
        <radialGradient id="wi-ball" cx="35%" cy="32%" r="70%">
          <stop offset="0" stopColor="#f0313c" />
          <stop offset="0.55" stopColor="#b8030f" />
          <stop offset="1" stopColor="#5e0207" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="url(#wi-glow)" />
      <rect x="0" y="440" width="800" height="160" fill="#0d3324" />
      <path d="M330 330 L470 330 L640 600 L160 600 Z" fill="url(#wi-pitch)" />
      <path d="M262 470 L538 470" stroke="#fff" strokeWidth="4" />
      <ellipse cx="400" cy="520" rx="120" ry="14" fill="#000" opacity="0.25" />
      {/* stumps: leg, middle (falling), off */}
      <g>
        <rect x="336" y="300" width="16" height="218" rx="7" fill="#fcf1dd" />
        <rect x="336" y="336" width="16" height="12" fill="#fcbc02" />
        <rect x="336" y="352" width="16" height="10" fill="#021028" />
      </g>
      <g transform="rotate(20 400 518)">
        <rect x="392" y="300" width="16" height="218" rx="7" fill="#fcf1dd" />
        <rect x="392" y="336" width="16" height="12" fill="#fcbc02" />
        <rect x="392" y="352" width="16" height="10" fill="#021028" />
      </g>
      <g transform="rotate(7 456 518)">
        <rect x="448" y="300" width="16" height="218" rx="7" fill="#fcf1dd" />
        <rect x="448" y="336" width="16" height="12" fill="#fcbc02" />
        <rect x="448" y="352" width="16" height="10" fill="#021028" />
      </g>
      {/* bails in flight */}
      <rect x="300" y="196" width="58" height="12" rx="6" fill="#e9c983" transform="rotate(-28 329 202)" />
      <rect x="470" y="168" width="58" height="12" rx="6" fill="#e9c983" transform="rotate(34 499 174)" />
      {/* sparks */}
      <g stroke="#fcbc02" strokeWidth="4" strokeLinecap="round">
        <path d="M410 330 l-30 -34" />
        <path d="M420 326 l8 -46" />
        <path d="M430 334 l40 -26" />
        <path d="M434 348 l44 4" />
      </g>
      {/* ball */}
      <circle cx="372" cy="356" r="30" fill="url(#wi-ball)" />
      <path d="M356 330 C 372 346, 372 366, 356 382" stroke="#fcf1dd" strokeWidth="2.5" fill="none" strokeDasharray="4 4" />
      <path d="M363 328 C 380 346, 380 366, 363 384" stroke="#fcf1dd" strokeWidth="2.5" fill="none" strokeDasharray="4 4" />
    </svg>
  );
}
