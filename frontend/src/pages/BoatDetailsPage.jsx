import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Anchor, ArrowRight, CheckCircle2, LifeBuoy, ShieldCheck, Users } from 'lucide-react';
import api, { formatCurrency, resolveAssetUrl } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BoatDetailsPage() {
  const { idOrSlug } = useParams();
  const [boat, setBoat] = useState(null);
  const [allBoats, setAllBoats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get(`/boats/${idOrSlug}`), api.get('/boats')])
      .then(([bRes, listRes]) => {
        setBoat(bRes.data.boat);
        setAllBoats((listRes.data.boats || []).filter((x) => x.slug !== idOrSlug));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [idOrSlug]);

  if (loading) return <div className="pt-28"><LoadingSpinner fullScreen /></div>;
  if (!boat) {
    return (
      <div className="pt-36 pb-24 text-center">
        <div className="frosted-panel mx-auto max-w-md p-8">
          <h2 className="font-display text-3xl font-bold text-slate-950">Vessel not found</h2>
          <Link to="/booking" className="btn-primary mt-6">Book a Boat</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="frosted-card grid gap-10 overflow-hidden p-6 lg:grid-cols-12 lg:p-10">
          <div className="h-80 overflow-hidden rounded-2xl lg:col-span-6 lg:h-[420px]">
            <img
              src={resolveAssetUrl(boat.image_url)}
              alt={boat.name}
              className="h-full w-full scale-[1.01] object-cover"
            />
          </div>
          <div className="flex flex-col justify-center lg:col-span-6">
            <span className="inline-block w-fit rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-teal-800">
              {boat.category}
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-slate-950">{boat.name}</h1>
            <p className="mt-4 leading-relaxed text-slate-700">{boat.description}</p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-sand-50 p-4 border border-slate-200/70">
                <p className="text-xs text-slate-600">Maximum Capacity</p>
                <p className="mt-1 flex items-center gap-1.5 font-bold text-slate-950">
                  <Users className="h-4 w-4 text-teal-700" />
                  {boat.capacity} Guests
                </p>
              </div>
              <div className="rounded-2xl bg-sand-50 p-4 border border-slate-200/70">
                <p className="text-xs text-slate-600">Vessel Rate</p>
                <p className="mt-1 font-bold text-slate-950">
                  {formatCurrency(boat.base_price)}{' '}
                  <span className="text-xs font-normal text-slate-600">
                    {boat.price_type === 'per_boat' ? '/ charter' : '/ person'}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-950">Onboard Features</h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {(boat.features || []).map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" /> {f}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-950">Safety Equipment</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(boat.safety_equipment || []).map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-900">
                    <LifeBuoy className="h-3.5 w-3.5 text-emerald-700" /> {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to={`/booking?boat_id=${boat.id}`} className="btn-primary">
                <Anchor className="h-4 w-4" />
                Reserve This Boat
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Status: {boat.availability_status}
              </span>
            </div>
          </div>
        </div>

        {allBoats.length > 0 && (
          <div className="mt-16">
            <h2 className="inline-block rounded-xl border border-slate-200/80 bg-white/90 px-5 py-2.5 font-display text-3xl font-bold text-slate-950 shadow-md backdrop-blur-md">
              Other Vessels in Our Fleet
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {allBoats.map((b) => (
                <Link
                  key={b.id}
                  to={`/boats/${b.slug}`}
                  className="frosted-panel group overflow-hidden transition hover:-translate-y-1"
                >
                  <div className="h-44 overflow-hidden">
                    <img
                      src={resolveAssetUrl(b.image_url)}
                      alt={b.name}
                      className="h-full w-full scale-[1.01] object-cover transition duration-500 group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-bold uppercase text-teal-700">{b.category}</span>
                    <h3 className="font-display text-xl font-bold text-slate-950">{b.name}</h3>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 group-hover:text-teal-700">
                      View Vessel <ArrowRight className="h-3.5 w-3.5" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
