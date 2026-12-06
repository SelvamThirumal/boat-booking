import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, MapPin, ShieldAlert, Star, Users } from 'lucide-react';
import api, { formatCurrency, resolveAssetUrl } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PackageDetailsPage() {
  const { idOrSlug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/packages/${idOrSlug}`)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [idOrSlug]);

  if (loading) return <div className="pt-28"><LoadingSpinner fullScreen /></div>;
  if (!data?.package) {
    return (
      <div className="pt-36 pb-24 text-center">
        <div className="frosted-panel mx-auto max-w-md p-8">
          <h2 className="font-display text-3xl font-bold text-slate-950">Package not found</h2>
          <Link to="/packages" className="btn-primary mt-6">Back to Packages</Link>
        </div>
      </div>
    );
  }

  const { package: pkg, schedules, reviews } = data;

  return (
    <div className="pt-24 pb-20">
      <div className="relative h-[420px] w-full overflow-hidden">
        <img
          src={resolveAssetUrl(pkg.image_url)}
          alt={pkg.name}
          className="h-full w-full scale-[1.01] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8 text-white">
          <div className="flex flex-wrap gap-2 mb-3">
            {pkg.destinations?.map((d) => (
              <span key={d.id} className="inline-flex items-center gap-1 rounded-full bg-teal-600/90 px-3 py-1 text-xs font-semibold">
                <MapPin className="h-3 w-3" /> {d.name}
              </span>
            ))}
          </div>
          <h1 className="font-display text-4xl font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-5xl">{pkg.name}</h1>
          <div className="mt-3 flex flex-wrap gap-6 text-sm text-slate-100">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-teal-300" /> {pkg.duration_minutes} Minutes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-teal-300" /> {pkg.min_passengers} – {pkg.max_passengers} Guests
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-8 lg:col-span-8">
          <div className="frosted-card p-8">
            <h2 className="font-display text-3xl font-bold text-slate-950">Voyage Overview</h2>
            <p className="mt-4 leading-relaxed text-slate-700">{pkg.description}</p>

            <h3 className="mt-8 font-display text-2xl font-bold text-slate-950">Included Facilities</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(pkg.included_facilities || []).map((fac) => (
                <div key={fac} className="flex items-center gap-2.5 rounded-xl bg-sand-50 px-4 py-3 text-sm font-medium text-slate-950">
                  <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                  {fac}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-amber-200 bg-amber-50/95 p-6 backdrop-blur-md shadow-lg">
            <div className="flex items-center gap-2 text-amber-950 font-bold">
              <ShieldAlert className="h-5 w-5 text-amber-700" />
              Safety Guidelines
            </div>
            <p className="mt-2 text-sm leading-relaxed text-amber-950/85">{pkg.safety_info}</p>
          </div>

          {reviews?.length > 0 && (
            <div className="frosted-card p-8">
              <h3 className="font-display text-2xl font-bold text-slate-950">Guest Reviews</h3>
              <div className="mt-5 space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-sand-50 p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-950">{r.customer_name}</span>
                      <div className="flex gap-0.5 text-amber-500">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="frosted-card sticky top-28 p-7">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Package Fare</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold text-slate-950">{formatCurrency(pkg.base_price)}</span>
              <span className="text-sm text-slate-600">per passenger</span>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Daily Departure Slots
              </p>
              <div className="mt-3 space-y-2">
                {(schedules || []).map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-sand-50 px-3.5 py-2 text-xs">
                    <span className="font-semibold text-slate-950">{s.slot_label}</span>
                    <span className="font-semibold text-teal-700">{s.max_slots_capacity} seats</span>
                  </div>
                ))}
              </div>
            </div>

            <Link
              to={`/booking?package_id=${pkg.id}${pkg.destinations?.[0] ? `&destination_id=${pkg.destinations[0].id}` : ''}`}
              className="btn-primary mt-7 w-full justify-center !py-3.5"
            >
              Book This Package
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
