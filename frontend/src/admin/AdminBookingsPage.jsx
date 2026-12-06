import { useEffect, useState } from 'react';
import api, { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/bookings?status=${statusFilter}`);
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleUpdate = async (id, payload) => {
    await api.patch(`/admin/bookings/${id}`, payload);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">Bookings Management</h1>
          <p className="text-sm text-slate-500">Confirm boarding, settle jetty balances, or manage cancellations.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field !w-48"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm border border-slate-200/70">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Booking ID</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Voyage</th>
                <th className="p-3.5">Date & Slot</th>
                <th className="p-3.5">Fare / Paid / Due</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="p-3.5 font-mono font-bold text-navy-900">{b.booking_code}</td>
                  <td className="p-3.5">
                    <p className="font-bold text-navy-900">{b.customer_name}</p>
                    <p className="text-slate-500">{b.customer_phone}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold">{b.package_name}</p>
                    <p className="text-slate-500">{b.boat_name} • {b.passenger_count} guests</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-medium">{b.booking_date}</p>
                    <p className="text-slate-500">{b.slot_label}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-bold">{formatCurrency(b.total_amount)}</p>
                    <p className="text-emerald-700">Paid: {formatCurrency(b.paid_amount)}</p>
                    {Number(b.due_amount) > 0 && (
                      <p className="text-amber-700">Due: {formatCurrency(b.due_amount)}</p>
                    )}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={b.booking_status}
                      onChange={(e) => handleUpdate(b.id, { booking_status: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="p-3.5 space-x-2">
                    {Number(b.due_amount) > 0 && b.booking_status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleUpdate(b.id, { mark_balance_paid: true })}
                        className="rounded-lg bg-teal-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-500"
                      >
                        Mark Full Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/payments')
      .then((res) => setPayments(res.data.payments || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Razorpay Payments Ledger</h1>
        <p className="text-sm text-slate-500">All verified orders, payment signatures, and transaction statuses.</p>
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm border border-slate-200/70">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Booking</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Order ID</th>
                <th className="p-3.5">Payment ID</th>
                <th className="p-3.5">Type / Method</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5 font-mono font-bold">{p.booking_code}</td>
                  <td className="p-3.5">{p.customer_name}</td>
                  <td className="p-3.5 font-mono text-slate-600">{p.razorpay_order_id}</td>
                  <td className="p-3.5 font-mono text-slate-600">{p.razorpay_payment_id || '-'}</td>
                  <td className="p-3.5 uppercase">{p.payment_type} • {p.payment_method}</td>
                  <td className="p-3.5 font-bold text-navy-900">{formatCurrency(p.amount)}</td>
                  <td className="p-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        p.status === 'captured'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.status === 'failed'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
