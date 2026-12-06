import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Users } from 'lucide-react';
import api, { formatCurrency, resolveAssetUrl } from '../services/api';
import SectionHeading from '../components/SectionHeading';
import LoadingSpinner from '../components/LoadingSpinner';
import { HorizontalParallaxTrack, ParallaxWaveAccent } from '../components/HorizontalParallax';

export default function PackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const selectedDest = searchParams.get('destination_id') || '';

  useEffect(() => {
    api.get('/destinations').then((res) => setDestinations(res.data.destinations || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const url = selectedDest ? `/packages?destination_id=${selectedDest}` : '/packages';
    api
      .get(url)
      .then((res) => setPackages(res.data.packages || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedDest]);

  return (
    <div className="relative pt-28 pb-20 overflow-x-clip">
      <ParallaxWaveAccent direction="right" variant="dark" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HorizontalParallaxTrack direction="left" distance={18} pointerStrength={6}>
          <SectionHeading
            eyebrow="Boating Packages"
            title="Curated Backwater Experiences"
            subtitle="Filter by destination to find guided mangrove safaris, Paradise Beach transfers, heritage trails, and sunset charters."
          />
        </HorizontalParallaxTrack>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              !selectedDest
                ? 'bg-navy-900 text-white shadow'
                : 'border border-slate-200 bg-white/[0.92] text-slate-950 backdrop-blur-md hover:border-teal-600'
            }`}
          >
            All Packages
          </button>
          {destinations.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSearchParams({ destination_id: String(d.id) })}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                selectedDest === String(d.id)
                  ? 'bg-navy-900 text-white shadow'
                  : 'border border-slate-200 bg-white/[0.92] text-slate-950 backdrop-blur-md hover:border-teal-600'
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : packages.length === 0 ? (
          <div className="frosted-panel mx-auto mt-12 max-w-md p-6 text-center text-slate-950">
            No active packages found for this filter.
          </div>
        ) : (
          <HorizontalParallaxTrack direction="right" distance={26} pointerStrength={-8} className="mt-12">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <div key={pkg.id} className="frosted-card flex flex-col overflow-hidden transition hover:-translate-y-1">
                  <div className="relative h-60 overflow-hidden">
                    <img
                      src={resolveAssetUrl(pkg.image_url)}
                      alt={pkg.name}
                      className="h-full w-full scale-[1.01] object-cover"
                    />
                    <div className="absolute right-4 bottom-4 rounded-full bg-white/95 px-4 py-1.5 text-sm font-bold text-slate-950 shadow backdrop-blur-md">
                      {formatCurrency(pkg.base_price)} <span className="text-xs font-normal text-slate-600">/ guest</span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-teal-700" />
                        {pkg.duration_minutes} mins
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-teal-700" />
                        {pkg.min_passengers}–{pkg.max_passengers} guests
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold text-slate-950">{pkg.name}</h3>
                    <p className="mt-2 text-sm text-slate-700">{pkg.short_description}</p>
                    <div className="mt-4 space-y-1.5 text-xs text-slate-700">
                      {(pkg.included_facilities || []).slice(0, 4).map((f) => (
                        <div key={f} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-auto pt-6 flex gap-3">
                      <Link to={`/booking?package_id=${pkg.id}`} className="btn-primary flex-1 !py-2.5">
                        Book Package
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link to={`/packages/${pkg.slug}`} className="btn-outline !py-2.5 !px-4">
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </HorizontalParallaxTrack>
        )}
      </div>
    </div>
  );
}
