import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data?.stats) return <p className="text-sm text-rose-600">Unable to load dashboard stats.</p>;

  const { stats, recentBookings, topPackages } = data;

  const cards = [
    { label: 'Total Revenue', value: formatCurrency(stats.total_revenue), icon: IndianRupee, color: 'bg-teal-600 text-white' },
    { label: 'Total Bookings', value: stats.total_bookings, icon: CalendarCheck, color: 'bg-navy-900 text-white' },
    { label: "Today's Bookings", value: stats.todays_bookings, icon: TrendingUp, color: 'bg-sky-600 text-white' },
    { label: 'Total Customers', value: stats.total_customers, icon: Users, color: 'bg-indigo-600 text-white' },
    { label: 'Confirmed Bookings', value: stats.confirmed_bookings, icon: CheckCircle2, color: 'bg-emerald-600 text-white' },
    { label: 'Pending Bookings', value: stats.pending_bookings, icon: Clock, color: 'bg-amber-500 text-white' },
    { label: 'Cancelled Bookings', value: stats.cancelled_bookings, icon: XCircle, color: 'bg-rose-600 text-white' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">Real-time MySQL booking metrics, fleet revenue, and pending actions.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200/70">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{c.label}</span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.color}`}>
                <c.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-navy-900">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70 lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-bold text-navy-900">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-xs font-bold text-teal-700 hover:underline">
              Manage All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2.5 pr-3">Code</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Package & Slot</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-navy-900">{b.booking_code}</td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-navy-900">{b.customer_name}</p>
                      <p className="text-slate-400">{b.customer_phone}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-medium text-slate-700">{b.package_name}</p>
                      <p className="text-slate-400">{b.booking_date} • {b.slot_label}</p>
                    </td>
                    <td className="py-3 pr-3 font-bold text-navy-900">{formatCurrency(b.total_amount)}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          b.booking_status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.booking_status === 'cancelled'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.booking_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70 lg:col-span-4 space-y-5">
          <h2 className="font-display text-2xl font-bold text-navy-900">Top Packages</h2>
          <div className="space-y-3">
            {topPackages.map((p) => (
              <div key={p.id} className="rounded-xl bg-sand-50 p-3.5">
                <div className="flex justify-between text-xs font-bold text-navy-900">
                  <span className="truncate pr-2">{p.name}</span>
                  <span>{formatCurrency(p.revenue)}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{p.booking_count} reservations</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
            <p className="font-bold">Pending Moderation & Support</p>
            <p>• {stats.unread_messages} new contact messages</p>
            <p>• {stats.pending_reviews} guest reviews awaiting approval</p>
          </div>
        </div>
      </div>
    </div>
  );
}
