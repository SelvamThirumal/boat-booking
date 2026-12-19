import { Link } from 'react-router-dom';
import { Anchor, Award, Compass, LifeBuoy, ShieldCheck, Users } from 'lucide-react';
import { resolveAssetUrl } from '../services/api';
import SectionHeading from '../components/SectionHeading';
import { HorizontalParallaxTrack, ParallaxWaveAccent } from '../components/HorizontalParallax';

export default function AboutPage() {
  return (
    <div className="relative pt-28 pb-20 overflow-x-clip">
      <ParallaxWaveAccent direction="left" variant="dark" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HorizontalParallaxTrack direction="left" distance={18} pointerStrength={6}>
          <SectionHeading
            eyebrow="Our Story"
            title="Crafting Safe, Unforgettable Backwater Voyages"
            subtitle="Born on the shores of Chunnambar in Puducherry, Jack Sparrow Boating Adventure blends maritime heritage, eco-conscious mangrove touring, and hospital-clean safety standards."
          />
        </HorizontalParallaxTrack>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:items-center">
          <HorizontalParallaxTrack direction="left" distance={22} pointerStrength={8}>
            <div className="relative">
              <div className="h-[460px] w-full overflow-hidden rounded-3xl border border-white/80 shadow-xl">
                <img
                  src={resolveAssetUrl('/uploads/seed/boat-captain.jpg')}
                  alt="Jack Sparrow Boating Adventure Lead Captain"
                  className="h-full w-full scale-[1.01] object-cover"
                />
              </div>
              <div className="frosted-panel absolute -bottom-5 -right-5 hidden p-5 sm:block">
                <p className="font-display text-3xl font-bold text-teal-700">12+ Years</p>
                <p className="text-xs font-medium text-slate-700">Licensed Coastal Navigation</p>
              </div>
            </div>
          </HorizontalParallaxTrack>

          <HorizontalParallaxTrack direction="right" distance={22} pointerStrength={-8}>
            <div className="frosted-card p-8 space-y-5">
              <h2 className="font-display text-3xl font-bold text-slate-950">
                Guided by Local Mariners Who Know Every Tide
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                From tranquil early-morning journeys through ancient mangrove corridors to thrilling coastal speed boat runs across the river mouth, every itinerary is built around tide safety, ecological respect, and zero-rush hospitality.
              </p>
              <p className="text-sm leading-relaxed text-slate-700">
                Our fleet spans nimble twin-outboard speed boats, low-wake eco motor boats, luxury teak-trimmed family pontoons, VIP sunset yachts, and 28-seater group excursion vessels — all serviced daily at our private dockyard.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-3">
                {[
                  { icon: LifeBuoy, label: '100% ISO Life Vests' },
                  { icon: ShieldCheck, label: 'Daily 14-Point Checks' },
                  { icon: Award, label: 'Certified Eco Guides' },
                  { icon: Users, label: '15,000+ Happy Guests' },
                ].map((item) => (
                  <div key={item.label} className="frosted-panel flex items-center gap-2.5 p-4">
                    <item.icon className="h-5 w-5 text-teal-700 shrink-0" />
                    <span className="text-xs font-bold text-slate-950">{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex gap-3">
                <Link to="/booking" className="btn-primary">
                  <Compass className="h-4 w-4" /> Book Your Boat
                </Link>
                <Link to="/contact" className="btn-outline">
                  <Anchor className="h-4 w-4 text-teal-700" /> Contact Jetty Desk
                </Link>
              </div>
            </div>
          </HorizontalParallaxTrack>
        </div>
      </div>
    </div>
  );
}
