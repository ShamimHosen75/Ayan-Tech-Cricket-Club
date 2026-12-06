/** Static, original illustration of a batter driving. Shown before 3D loads and when it can't run. */
export function BatterIllustration({ className }: { className?: string }) {
  const navy = "#0b1d4a";
  const gold = "#fcbc02";
  return (
    <svg className={className} viewBox="0 0 800 600" role="img" aria-label="Illustration: a batter in navy and gold kit drives the ball">
      <defs>
        <radialGradient id="bi-glow" cx="55%" cy="35%" r="65%">
          <stop offset="0" stopColor="#16294a" />
          <stop offset="1" stopColor="#021028" />
        </radialGradient>
        <radialGradient id="bi-ball" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfc8b8" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="url(#bi-glow)" />
      <rect y="470" width="800" height="130" fill="#0d3324" />
      <path d="M250 470 L560 470 L660 600 L150 600 Z" fill="#c9ad74" />
      <ellipse cx="400" cy="560" rx="150" ry="16" fill="#000" opacity="0.25" />
      {/* back leg */}
      <path d="M392 330 L420 440 L432 548" stroke={navy} strokeWidth="38" strokeLinecap="round" fill="none" />
      <rect x="410" y="452" width="40" height="92" rx="14" fill={navy} />
      <rect x="410" y="478" width="40" height="7" fill={gold} />
      <rect x="406" y="540" width="62" height="20" rx="8" fill="#f4f1ea" />
      {/* front leg, striding */}
      <path d="M370 330 L322 430 L300 548" stroke={navy} strokeWidth="40" strokeLinecap="round" fill="none" />
      <rect x="282" y="448" width="42" height="96" rx="14" fill={navy} transform="rotate(10 303 496)" />
      <rect x="280" y="476" width="44" height="7" fill={gold} transform="rotate(10 303 496)" />
      <rect x="262" y="540" width="64" height="20" rx="8" fill="#f4f1ea" />
      {/* torso */}
      <path d="M352 210 Q410 196 428 228 L414 336 Q380 348 350 334 Z" fill={navy} />
      <rect x="350" y="322" width="68" height="10" rx="4" fill={gold} />
      <path d="M392 214 L384 330" stroke={gold} strokeWidth="5" />
      {/* arms reaching to the bat */}
      <path d="M368 222 L320 280 L290 312" stroke={navy} strokeWidth="26" strokeLinecap="round" fill="none" />
      <path d="M412 226 L360 292 L300 322" stroke={navy} strokeWidth="26" strokeLinecap="round" fill="none" />
      <circle cx="292" cy="312" r="17" fill="#f4f1ea" />
      <circle cx="306" cy="326" r="17" fill="#f4f1ea" />
      {/* bat in follow-through through the line */}
      <g transform="rotate(-62 300 318)">
        <rect x="294" y="318" width="12" height="70" rx="5" fill="#1a1a1a" />
        <rect x="284" y="384" width="32" height="170" rx="10" fill="#e8cf9c" />
        <rect x="290" y="420" width="20" height="40" rx="3" fill={gold} />
      </g>
      {/* helmet */}
      <circle cx="384" cy="176" r="36" fill="#c68a5e" />
      <path d="M346 172 A40 40 0 0 1 424 160 L428 176 L346 180 Z" fill={navy} />
      <path d="M346 186 Q340 206 356 214 M346 196 L364 210" stroke={gold} strokeWidth="4" fill="none" />
      {/* ball leaving the bat with a trail */}
      <path d="M150 300 Q100 280 60 250" stroke={gold} strokeWidth="6" strokeLinecap="round" strokeDasharray="2 14" fill="none" />
      <circle cx="170" cy="306" r="16" fill="url(#bi-ball)" />
      <path d="M160 294 Q172 306 162 320" stroke="#b8030f" strokeWidth="2.5" fill="none" />
    </svg>
  );
}
