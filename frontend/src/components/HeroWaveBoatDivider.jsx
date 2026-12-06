import { motion } from 'framer-motion';

export default function HeroWaveBoatDivider({ reducedMotion = false }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 overflow-hidden sm:h-36"
    >
      {/* Subtle bottom vignette to guarantee zero hard edge behind translucent waves */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-[#09171a]/55 to-[#09171a]" />

      {/* Wave Layer 1: Back translucent teal crest */}
      <motion.div
        animate={reducedMotion ? undefined : { x: ['0%', '-50%'] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        className="absolute bottom-2 left-0 h-24 w-[200%] will-change-transform sm:h-28"
      >
        <svg
          viewBox="0 0 2880 120"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,48 C240,12 480,84 720,48 C960,12 1200,84 1440,48 C1680,12 1920,84 2160,48 C2400,12 2640,84 2880,48 L2880,120 L0,120 Z"
            fill="rgba(13, 148, 136, 0.28)"
          />
          <path
            d="M0,48 C240,12 480,84 720,48 C960,12 1200,84 1440,48 C1680,12 1920,84 2160,48 C2400,12 2640,84 2880,48"
            fill="none"
            stroke="rgba(94, 234, 212, 0.35)"
            strokeWidth="1.5"
          />
        </svg>
      </motion.div>

      {/* Sailing Minimalist Houseboat / Canoe gliding left-to-right along the top wave crest */}
      <motion.div
        initial={reducedMotion ? { left: '62%' } : { left: '-12%' }}
        animate={reducedMotion ? { left: '62%' } : { left: ['-12%', '108%'] }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 24, repeat: Infinity, ease: 'linear' }
        }
        className="absolute bottom-[36px] z-10 will-change-transform sm:bottom-[44px]"
      >
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  y: [0, -6, 1, -4, 0],
                  rotate: [-2.4, 2.6, -1.6, 2.1, -2.4],
                }
          }
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex items-end"
        >
          {/* Soft Water Ripple Trail behind stern */}
          {!reducedMotion && (
            <motion.svg
              width="76"
              height="18"
              viewBox="0 0 76 18"
              fill="none"
              animate={{ opacity: [0.45, 0.85, 0.45], scaleX: [0.92, 1.06, 0.92] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="-mr-2 mb-0.5 origin-right"
            >
              <path
                d="M74 10 C56 8, 38 11, 14 10"
                stroke="#5EEAD4"
                strokeOpacity="0.65"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M70 14 C52 13, 34 15, 6 14"
                stroke="#CCFBF1"
                strokeOpacity="0.4"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeDasharray="6 5"
              />
              <ellipse
                cx="66"
                cy="12"
                rx="8"
                ry="2.2"
                stroke="#99F6E4"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            </motion.svg>
          )}

          {/* Sleek Minimalist Backwater Houseboat / Canoe SVG */}
          <svg
            width="68"
            height="34"
            viewBox="0 0 68 34"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_4px_10px_rgba(3,12,18,0.65)]"
          >
            {/* Arched thatched / teak houseboat cabin */}
            <path
              d="M17 20 C19 9, 38 9, 44 20 Z"
              fill="#0B2D36"
              stroke="#5EEAD4"
              strokeWidth="1.4"
            />
            {/* Cabin ridge trim */}
            <path
              d="M21 15 C26 11.5, 35 11.5, 40 15"
              stroke="#2DD4BF"
              strokeOpacity="0.7"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            {/* Warm cabin windows & bow lantern */}
            <circle cx="26" cy="17" r="1.4" fill="#FDE68A" />
            <circle cx="32" cy="17" r="1.4" fill="#FDE68A" />
            <circle cx="38" cy="17" r="1.4" fill="#FDE68A" />
            <circle cx="55" cy="19.5" r="1.3" fill="#FDE68A" />

            {/* Curved Kerala-style backwater canoe hull */}
            <path
              d="M4 20 C12 20.5, 52 20.5, 64 16 C61 23, 52 27.5, 34 27.5 C16 27.5, 7 24.5, 4 20 Z"
              fill="#0F766E"
              stroke="#99F6E4"
              strokeWidth="1.3"
            />
            {/* Hull waterline highlight */}
            <path
              d="M10 23.5 C24 25, 46 24.8, 59 20.8"
              stroke="#CCFBF1"
              strokeOpacity="0.75"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* Wave Layer 2: Mid deep-teal undulating swell */}
      <motion.div
        animate={reducedMotion ? undefined : { x: ['-50%', '0%'] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
        className="absolute bottom-0 left-0 z-20 h-20 w-[200%] will-change-transform sm:h-24"
      >
        <svg
          viewBox="0 0 2880 110"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,46 C220,82 500,14 720,46 C940,78 1220,14 1440,46 C1660,78 1940,14 2160,46 C2380,78 2660,14 2880,46 L2880,110 L0,110 Z"
            fill="rgba(9, 43, 49, 0.72)"
          />
          <path
            d="M0,46 C220,82 500,14 720,46 C940,78 1220,14 1440,46 C1660,78 1940,14 2160,46 C2380,78 2660,14 2880,46"
            fill="none"
            stroke="rgba(45, 212, 191, 0.3)"
            strokeWidth="1.3"
          />
        </svg>
      </motion.div>

      {/* Wave Layer 3: Foreground wave seamlessly matching #09171a lower section */}
      <motion.div
        animate={reducedMotion ? undefined : { x: ['0%', '-50%'] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        className="absolute -bottom-px left-0 z-30 h-14 w-[200%] will-change-transform sm:h-16"
      >
        <svg
          viewBox="0 0 2880 80"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,32 C240,6 480,58 720,32 C960,6 1200,58 1440,32 C1680,6 1920,58 2160,32 C2400,6 2640,58 2880,32 L2880,80 L0,80 Z"
            fill="#09171a"
          />
          <path
            d="M0,32 C240,6 480,58 720,32 C960,6 1200,58 1440,32 C1680,6 1920,58 2160,32 C2400,6 2640,58 2880,32"
            fill="none"
            stroke="rgba(45, 212, 191, 0.22)"
            strokeWidth="1.2"
          />
        </svg>
      </motion.div>
    </div>
  );
}
