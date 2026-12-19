import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { getPageBackgroundImageUrl } from '../config/themeAssets';
import WaterRippleCanvas from './WaterRippleCanvas';

export default function GlobalAmbientWater() {
  const waterCanvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const pageBackgroundUrl = getPageBackgroundImageUrl(location.pathname);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const onMouseMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const normX = e.clientX / w;
      const normY = e.clientY / h;
      waterCanvasRef.current?.spawnRipple(normX, normY);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0C3659]"
    >
      {/* Bright full-page Chunnambar Backwaters water wave/ripple layer */}
      <div className="absolute inset-0 opacity-95">
        <WaterRippleCanvas
          key={pageBackgroundUrl}
          ref={waterCanvasRef}
          src={pageBackgroundUrl}
          alt=""
          maxDpr={2}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      </div>

      {/* Ambient sunlight shimmer & coastal wave contour layer */}
      <div className="absolute inset-0">
        {!prefersReducedMotion && (
          <div
            className="animate-water-shimmer absolute inset-0 mix-blend-soft-light opacity-70"
            style={{
              background:
                'radial-gradient(ellipse 52% 34% at 24% 28%, rgba(80, 176, 224, 0.28) 0%, rgba(255, 250, 235, 0.16) 45%, transparent 75%), radial-gradient(ellipse 48% 30% at 78% 70%, rgba(32, 128, 192, 0.25) 0%, rgba(255, 255, 255, 0.14) 45%, transparent 75%)',
            }}
          />
        )}

        <svg
          className="animate-water-drift absolute inset-0 h-full w-full opacity-[0.25]"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
        >
          <path
            d="M-100 180 Q 260 120 620 180 T 1340 180 T 1640 180"
            fill="none"
            stroke="#50B0E0"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          <path
            d="M-100 440 Q 280 500 660 440 T 1380 440 T 1640 440"
            fill="none"
            stroke="#7CC8F0"
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />
          <path
            d="M-100 720 Q 320 660 720 720 T 1440 720 T 1680 720"
            fill="none"
            stroke="#50B0E0"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}
