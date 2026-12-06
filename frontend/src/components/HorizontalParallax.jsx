export function HorizontalParallaxTrack({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function ParallaxWaveAccent({ variant = 'light' }) {
  const strokeColor = variant === 'dark' ? '#2DD4BF' : '#0D9488';
  const strokeOpacity = variant === 'dark' ? '0.16' : '0.14';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
      >
        <path
          d="M-80 140 Q 280 70 640 140 T 1360 140 T 1620 140"
          fill="none"
          stroke={strokeColor}
          strokeOpacity={strokeOpacity}
          strokeWidth="1.5"
        />
        <path
          d="M-80 280 Q 340 340 720 280 T 1440 280 T 1640 280"
          fill="none"
          stroke={strokeColor}
          strokeOpacity={strokeOpacity}
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
