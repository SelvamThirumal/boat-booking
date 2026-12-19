import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Compass, Waves } from 'lucide-react';
import WaterRippleCanvas from './WaterRippleCanvas';
import HeroBoat3D from './HeroBoat3D';
import HeroWaveBoatDivider from './HeroWaveBoatDivider';
import { HERO_WATER_IMAGE_URL } from '../config/themeAssets';

const HERO_CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const HERO_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function HeroSection({
  destinations,
  quickBooking,
  setQuickBooking,
  onQuickSearch,
}) {
  const heroRef = useRef(null);
  const waterCanvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  // Scroll-linked vertical parallax so background moves slower than foreground
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const scrollBgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  // Interactive vertical micro-parallax without horizontal shift
  const rawMouseY = useMotionValue(0);
  const mouseParallaxY = useSpring(rawMouseY, { stiffness: 45, damping: 22, mass: 0.6 });

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;

    rawMouseY.set(-(normY - 0.5) * 14);

    // Trigger expanding water ripples at cursor coordinates
    waterCanvasRef.current?.spawnRipple(normX, normY);
  };

  const handleMouseLeave = () => {
    rawMouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative z-10 flex min-h-screen items-center pt-24 pb-36 sm:pb-44 overflow-hidden bg-navy-950"
    >
      {/* Overscanned WebGL Water Wave & Interactive Ripple Canvas */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={prefersReducedMotion ? undefined : { y: scrollBgY }}
          className="absolute -inset-x-6 -top-8 -bottom-20 will-change-transform"
        >
          <motion.div
            style={prefersReducedMotion ? undefined : { y: mouseParallaxY }}
            className="h-full w-full will-change-transform"
          >
            <WaterRippleCanvas
              ref={waterCanvasRef}
              src={HERO_WATER_IMAGE_URL}
              alt="Jack Sparrow Boating Adventure Backwaters Aerial View"
              reducedMotion={Boolean(prefersReducedMotion)}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Subtle atmospheric sea-breeze sunlight layer above canvas */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="animate-water-shimmer pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            background:
              'radial-gradient(ellipse 46% 26% at 64% 58%, rgba(45, 212, 191, 0.28) 0%, rgba(255, 250, 235, 0.14) 40%, transparent 72%)',
          }}
        />
      )}

      {/* Light Gradient Readability Overlay preserving bright animated water */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#041218]/50 via-[#041218]/20 to-[#041218]/45" />

      {/* Animated 3D Outboard Boat on Right-Side Ocean Water */}
      <HeroBoat3D reducedMotion={Boolean(prefersReducedMotion)} />

      {/* Foreground Content (100% crisp & undistorted) */}
      <motion.div
        variants={HERO_CONTAINER_VARIANTS}
        initial={prefersReducedMotion ? 'visible' : 'hidden'}
        animate="visible"
        className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-3xl">
          <motion.span
            variants={HERO_ITEM_VARIANTS}
            className="inline-flex items-center gap-2 rounded-full border border-[#50B0E0]/45 bg-[#0C3659]/55 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#50B0E0] backdrop-blur-sm drop-shadow-[0_2px_10px_rgba(12,54,89,0.85)]"
          >
            <Waves className="h-3.5 w-3.5 text-[#50B0E0]" />
            Chunnambar Backwaters • Puducherry
          </motion.span>

          <motion.h1
            variants={HERO_ITEM_VARIANTS}
            className="mt-5 font-display text-4xl font-bold leading-[1.08] text-white drop-shadow-[0_2px_10px_rgba(12,54,89,0.85)] sm:text-6xl lg:text-7xl"
          >
            Discover the Beauty of the Backwaters
          </motion.h1>

          <motion.p
            variants={HERO_ITEM_VARIANTS}
            className="mt-5 max-w-2xl text-base leading-relaxed text-slate-100 drop-shadow-[0_2px_10px_rgba(12,54,89,0.85)] sm:text-lg"
          >
            Glide beneath emerald mangrove tunnels, race across the turquoise river mouth on twin-outboard speed boats, and anchor at secluded golden sandbars with licensed captains.
          </motion.p>

          <motion.div variants={HERO_ITEM_VARIANTS} className="mt-8 flex flex-wrap items-center gap-4">
            <Link to="/booking" className="btn-primary !px-8 !py-4 text-base shadow-xl shadow-teal-950/40">
              <Compass className="h-5 w-5" />
              Book Your Boat
            </Link>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-full border border-[#50B0E0]/45 bg-[#0C3659]/55 px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition hover:border-[#50B0E0]/80 hover:bg-[#2080C0]/30 drop-shadow-[0_2px_10px_rgba(12,54,89,0.85)]"
            >
              Explore Packages
              <ArrowRight className="h-4 w-4 text-[#50B0E0]" />
            </Link>
          </motion.div>

          <motion.div
            variants={HERO_ITEM_VARIANTS}
            className="mt-10 grid grid-cols-3 gap-6 max-w-lg border-t border-white/25 pt-6 text-white drop-shadow-[0_2px_10px_rgba(12,54,89,0.85)]"
          >
            <div>
              <p className="font-display text-3xl font-bold text-[#50B0E0]">15k+</p>
              <p className="text-xs text-slate-100">Happy Voyagers</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#50B0E0]">5</p>
              <p className="text-xs text-slate-100">Signature Routes</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#50B0E0]">100%</p>
              <p className="text-xs text-slate-100">ISO Life Jackets</p>
            </div>
          </motion.div>
        </div>

        {/* Floating Quick Booking Bar — Dark Glassmorphism */}
        <motion.form
          variants={HERO_ITEM_VARIANTS}
          onSubmit={onQuickSearch}
          className="mt-10 grid gap-4 rounded-2xl border border-white/25 bg-[#0C3659]/75 p-5 font-sans shadow-[0_20px_50px_rgba(12,54,89,0.45)] backdrop-blur-xl transition duration-300 hover:border-white/35 md:grid-cols-4 md:items-end lg:p-6"
        >
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#7CC8F0]">
              Destination
            </label>
            <select
              value={quickBooking.destination_id}
              onChange={(e) => setQuickBooking({ ...quickBooking, destination_id: e.target.value })}
              className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur-md transition duration-200 hover:border-[#50B0E0]/60 hover:bg-white/15 focus:border-[#50B0E0] focus:bg-[#145285]/90 focus:outline-none focus:ring-2 focus:ring-[#50B0E0]/35 [color-scheme:dark]"
            >
              <option value="" className="bg-[#0C3659] text-white">
                All Backwater Routes
              </option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id} className="bg-[#0C3659] text-white">
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#7CC8F0]">
              Preferred Date
            </label>
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={quickBooking.booking_date}
              onChange={(e) => setQuickBooking({ ...quickBooking, booking_date: e.target.value })}
              className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur-md transition duration-200 hover:border-[#50B0E0]/60 hover:bg-white/15 focus:border-[#50B0E0] focus:bg-[#145285]/90 focus:outline-none focus:ring-2 focus:ring-[#50B0E0]/35 [color-scheme:dark]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#7CC8F0]">
              Passengers
            </label>
            <input
              type="number"
              min="1"
              max="28"
              value={quickBooking.passenger_count}
              onChange={(e) => setQuickBooking({ ...quickBooking, passenger_count: Number(e.target.value) })}
              className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur-md transition duration-200 hover:border-[#50B0E0]/60 hover:bg-white/15 focus:border-[#50B0E0] focus:bg-[#145285]/90 focus:outline-none focus:ring-2 focus:ring-[#50B0E0]/35 [color-scheme:dark]"
            />
          </div>
          <div>
            <button
              type="submit"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 text-sm font-semibold text-white shadow-lg shadow-teal-950/40 transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-400 hover:shadow-teal-500/30 focus:outline-none focus:ring-2 focus:ring-teal-300/50 active:translate-y-0"
            >
              Check Availability
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.form>
      </motion.div>

      {/* Seamless Multi-Layer Wave & Sailing Houseboat Seam Divider */}
      <HeroWaveBoatDivider reducedMotion={Boolean(prefersReducedMotion)} />
    </section>
  );
}
