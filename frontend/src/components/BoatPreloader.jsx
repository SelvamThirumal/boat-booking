import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BACKGROUND_WATER_IMAGE_URL } from '../config/themeAssets';

export default function BoatPreloader() {
  const [visible, setVisible] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    let minDelayDone = false;
    let assetsReady = document.readyState === 'complete';
    let dismissed = false;

    const tryDismiss = () => {
      if (!dismissed && minDelayDone && assetsReady) {
        dismissed = true;
        setVisible(false);
      }
    };

    // Preload background water image cleanly with anonymous CORS
    const preloadBg = new Image();
    preloadBg.crossOrigin = 'anonymous';
    preloadBg.onload = () => {
      assetsReady = true;
      tryDismiss();
    };
    preloadBg.onerror = () => {
      assetsReady = true;
      tryDismiss();
    };
    preloadBg.src = BACKGROUND_WATER_IMAGE_URL;

    const onWindowLoad = () => {
      assetsReady = true;
      tryDismiss();
    };

    if (document.readyState !== 'complete') {
      window.addEventListener('load', onWindowLoad, { once: true });
    }

    const minTimer = window.setTimeout(
      () => {
        minDelayDone = true;
        tryDismiss();
      },
      prefersReducedMotion ? 250 : 1200
    );

    // Failsafe so preloader never hangs even on slow external network assets
    const maxTimer = window.setTimeout(() => {
      dismissed = true;
      setVisible(false);
    }, 2400);

    return () => {
      window.removeEventListener('load', onWindowLoad);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="boat-suthura-preloader"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#0C3659] px-6 text-white font-sans"
          aria-live="polite"
          aria-label="Loading Jack Sparrow Boating Adventure"
        >
          {/* Ambient Lagoon Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(80, 176, 224, 0.24) 0%, rgba(20, 82, 133, 0.52) 45%, rgba(12, 54, 89, 0.96) 80%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Orbiting Boat ("Boat-Suthura") + Expanding Water Ripple Ring */}
            <div className="relative flex h-44 w-44 items-center justify-center">
              {/* Outer expanding water ripples */}
              {!prefersReducedMotion && (
                <>
                  <motion.div
                    animate={{ scale: [0.85, 1.38], opacity: [0.55, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute h-36 w-36 rounded-full border border-[#50B0E0]/50"
                  />
                  <motion.div
                    animate={{ scale: [0.85, 1.38], opacity: [0.45, 0] }}
                    transition={{ duration: 2.4, delay: 1.2, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute h-36 w-36 rounded-full border border-[#7CC8F0]/40"
                  />
                </>
              )}

              {/* Subtle water track ring */}
              <div className="absolute h-32 w-32 rounded-full border border-[#50B0E0]/25 bg-[#2080C0]/10 shadow-[0_0_40px_rgba(80,176,224,0.22)]" />
              <div className="absolute h-20 w-20 rounded-full border border-dashed border-[#50B0E0]/25" />

              {/* Rotating wake arc + circling top-down boat */}
              <motion.div
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
                className="relative h-32 w-32 will-change-transform"
              >
                {/* Trailing SVG water wake arc */}
                <svg
                  className="absolute inset-0 h-full w-full"
                  viewBox="0 0 128 128"
                  fill="none"
                >
                  <defs>
                    <linearGradient id="wakeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#50B0E0" stopOpacity="0" />
                      <stop offset="70%" stopColor="#50B0E0" stopOpacity="0.55" />
                      <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.95" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 18 64 A 46 46 0 0 1 64 18"
                    stroke="url(#wakeGrad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Top-down Backwater Wooden Boat positioned at 12 o'clock, sailing clockwise */}
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                  <svg
                    width="34"
                    height="20"
                    viewBox="0 0 34 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-[0_3px_8px_rgba(80,176,224,0.65)]"
                  >
                    {/* Boat hull */}
                    <path
                      d="M3 5.5 C12 2.5, 22 2.5, 32 10 C22 17.5, 12 17.5, 3 14.5 C1.5 12.5, 1.5 7.5, 3 5.5 Z"
                      fill="#F8FAFC"
                      stroke="#50B0E0"
                      strokeWidth="1.5"
                    />
                    {/* Teak cabin / canopy */}
                    <rect
                      x="8"
                      y="6.2"
                      width="13"
                      height="7.6"
                      rx="3"
                      fill="#E03020"
                    />
                    {/* Fore deck accent */}
                    <path
                      d="M23 7.5 L28 10 L23 12.5 Z"
                      fill="#145285"
                    />
                  </svg>
                </div>
              </motion.div>

              {/* Center Compass / Lagoon Emblem */}
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#50B0E0]/40 bg-[#145285]/90 shadow-lg">
                <span className="text-xs font-bold tracking-widest text-[#50B0E0]">JS</span>
              </div>
            </div>

            {/* Brand & Subtle Loading Text */}
            <h2 className="mt-5 text-2xl font-bold tracking-wide text-white">
              Jack <span className="text-[#50B0E0]">Sparrow</span>
            </h2>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-[#50B0E0]">
              Boating Adventure
            </p>
            <p className="mt-1.5 text-sm font-medium text-sky-100/85">
              Preparing your backwater voyage...
            </p>

            {/* Subtle animated wave progress bar */}
            <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/15">
              <motion.div
                animate={
                  prefersReducedMotion
                    ? { x: '0%' }
                    : { x: ['-100%', '100%'] }
                }
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#E03020] to-transparent"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
