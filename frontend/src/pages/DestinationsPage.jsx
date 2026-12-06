import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Sparkles } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api';
import SectionHeading from '../components/SectionHeading';
import LoadingSpinner from '../components/LoadingSpinner';
import { HorizontalParallaxTrack, ParallaxWaveAccent } from '../components/HorizontalParallax';

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/destinations')
      .then((res) => setDestinations(res.data.destinations || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="relative pt-28 pb-20 overflow-x-clip">
      <ParallaxWaveAccent direction="left" variant="dark" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HorizontalParallaxTrack direction="left" distance={18} pointerStrength={6}>
          <SectionHeading
            eyebrow="Backwater Destinations"
            title="Charted Coastal Sanctuaries"
            subtitle="Every route departs from our Chunnambar Jetty and explores distinct mangrove, estuary, heritage, and sandbar ecosystems."
          />
        </HorizontalParallaxTrack>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="mt-14 space-y-10">
            {destinations.map((dest, idx) => (
              <HorizontalParallaxTrack
                key={dest.id}
                direction={idx % 2 === 0 ? 'right' : 'left'}
                distance={24}
                pointerStrength={idx % 2 === 0 ? -7 : 7}
              >
                <div className="frosted-card grid overflow-hidden lg:grid-cols-12">
                  <div className={`overflow-hidden lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <img
                      src={resolveAssetUrl(dest.image_url)}
                      alt={dest.name}
                      className="h-72 w-full scale-[1.01] object-cover lg:h-full"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-8 lg:col-span-7 lg:p-10">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-teal-800">
                        <MapPin className="h-3.5 w-3.5 text-teal-700" />
                        {dest.location_details}
                      </span>
                      {dest.best_time && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-sand-100 px-3 py-1 text-slate-950">
                          <Clock className="h-3.5 w-3.5 text-teal-700" />
                          Best: {dest.best_time}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-4 font-display text-3xl font-bold text-slate-950">{dest.name}</h2>
                    <p className="mt-2 text-sm font-medium text-teal-700">{dest.tagline}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-700">{dest.description}</p>

                    {(dest.highlights || []).length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {dest.highlights.map((h) => (
                          <span
                            key={h}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-sand-50 px-3 py-1 text-xs font-medium text-slate-950"
                          >
                            <Sparkles className="h-3 w-3 text-teal-700" />
                            {h}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link to={`/booking?destination_id=${dest.id}`} className="btn-primary">
                        Book Boat to {dest.name}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link to={`/packages?destination_id=${dest.id}`} className="btn-outline">
                        View Matching Packages
                      </Link>
                    </div>
                  </div>
                </div>
              </HorizontalParallaxTrack>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
