/** Static clay-pot illustration for devices without WebGL. Same composition and palette as the 3D scene. */
export default function MatkaFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg viewBox="0 0 400 420" className="h-[62vh] max-h-[560px] w-auto" role="img" aria-label="A clay matka pot with steam rising">
        <defs>
          <radialGradient id="glow" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#cf5527" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1a0807" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="clay" x1="0" x2="1">
            <stop offset="0%" stopColor="#4c1311" />
            <stop offset="45%" stopColor="#aa4826" />
            <stop offset="100%" stopColor="#3a140b" />
          </linearGradient>
        </defs>
        <ellipse cx="200" cy="250" rx="200" ry="170" fill="url(#glow)" />
        <path d="M160 40c-20 30 20 50 0 80M200 20c-25 35 25 60 0 100M240 40c-20 30 20 50 0 80" stroke="#fcf6d7" strokeOpacity=".35" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M128 150h144l-6 16c50 30 70 70 66 120-6 70-60 104-132 104S74 356 68 286c-4-50 16-90 66-120z" fill="url(#clay)" />
        <rect x="118" y="140" width="164" height="18" rx="9" fill="#9f432a" />
        <path d="M95 210q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0" stroke="#fcf6d7" strokeWidth="4" fill="none" />
        <ellipse cx="200" cy="400" rx="120" ry="10" fill="#000" opacity=".5" />
      </svg>
    </div>
  );
}
