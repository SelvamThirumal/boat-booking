import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Anchor,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Printer,
  Users,
} from 'lucide-react';
import api, { API_BASE_URL, formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BookingConfirmationPage() {
  const { bookingCode } = useParams();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/bookings/${bookingCode}`)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [bookingCode]);

  if (loading) return <div className="pt-28"><LoadingSpinner fullScreen /></div>;
  if (!data?.booking) {
    return (
      <div className="pt-36 pb-24 text-center px-4">
        <div className="frosted-card mx-auto max-w-md p-8">
          <h2 className="font-display text-3xl font-bold text-slate-950">Booking not found</h2>
          <Link to="/booking" className="btn-primary mt-6">New Booking</Link>
        </div>
      </div>
    );
  }

  const { booking, payments } = data;
  const invoiceUrl = `${API_BASE_URL}/bookings/${booking.booking_code}/invoice`;
  const adminWhatsAppStatus = location.state?.adminWhatsAppStatus;

  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="frosted-card overflow-hidden">
          <div className="bg-gradient-to-r from-navy-900 to-teal-800 px-8 py-10 text-center text-white">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-400/20 text-teal-300 ring-4 ring-teal-300/30">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
              Reservation {booking.booking_status}
            </p>
            <h1 className="mt-1 font-display text-4xl font-bold text-white">Ahoy, {booking.customer_name}!</h1>
            <p className="mt-2 text-sm text-slate-200">
              Booking Reference: <span className="font-mono font-bold text-white">{booking.booking_code}</span>
            </p>
          </div>

          <div className="p-8 space-y-6">
            <div
              className={`rounded-xl border px-4 py-3 text-sm ${
                adminWhatsAppStatus === 'sent'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : adminWhatsAppStatus === 'failed'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-teal-200 bg-teal-50 text-teal-800'
              }`}
            >
              Your reservation is saved in the admin dashboard.
              {adminWhatsAppStatus === 'sent'
                ? ' The booking team was also notified on WhatsApp.'
                : adminWhatsAppStatus === 'not_configured'
                ? ' Automatic WhatsApp notifications need server configuration.'
                : adminWhatsAppStatus === 'failed'
                ? ' The automatic WhatsApp notification could not be sent.'
                : ''}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="frosted-panel p-4">
                <p className="text-xs font-bold uppercase text-teal-700">Destination & Package</p>
                <p className="mt-1 font-bold text-slate-950">{booking.package_name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-700">
                  <MapPin className="h-3.5 w-3.5 text-teal-700" /> {booking.destination_name}
                </p>
              </div>
              <div className="frosted-panel p-4">
                <p className="text-xs font-bold uppercase text-teal-700">Vessel & Passengers</p>
                <p className="mt-1 flex items-center gap-1.5 font-bold text-slate-950">
                  <Anchor className="h-4 w-4 text-teal-700" /> {booking.boat_name} ({booking.boat_category})
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-700">
                  <Users className="h-3.5 w-3.5 text-teal-700" /> {booking.passenger_count} Guests
                </p>
              </div>
              <div className="frosted-panel p-4">
                <p className="text-xs font-bold uppercase text-teal-700">Date & Time Slot</p>
                <p className="mt-1 flex items-center gap-1.5 font-bold text-slate-950">
                  <Calendar className="h-4 w-4 text-teal-700" /> {booking.booking_date}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-700">
                  <Clock className="h-3.5 w-3.5 text-teal-700" /> {booking.slot_label}
                </p>
              </div>
              <div className="frosted-panel p-4">
                <p className="text-xs font-bold uppercase text-teal-700">Payment Summary</p>
                <p className="mt-1 font-bold text-emerald-700">
                  Paid: {formatCurrency(booking.paid_amount)} ({booking.payment_status.toUpperCase()})
                </p>
                <p className="mt-0.5 text-xs text-slate-700">
                  Total: {formatCurrency(booking.total_amount)} • Due at Jetty: {formatCurrency(booking.due_amount)}
                </p>
              </div>
            </div>

            {payments?.[0]?.razorpay_payment_id && (
              <div className="rounded-xl border border-slate-200 bg-sand-50 px-4 py-3 text-xs text-slate-700 flex flex-wrap justify-between gap-2">
                <span>Razorpay Payment ID: <strong className="font-mono text-slate-950">{payments[0].razorpay_payment_id}</strong></span>
                <span>
                  {booking.customer_email ? 'Contact email:' : 'Email:'}{' '}
                  <strong className="text-slate-950">
                    {booking.customer_email || 'Not provided; use this page for your confirmation'}
                  </strong>
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={invoiceUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary flex-1 justify-center"
              >
                <Download className="h-4 w-4" />
                Download PDF Invoice
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-outline !px-4"
                title="Print Confirmation"
              >
                <Printer className="h-4 w-4" />
              </button>
            </div>

            <div className="flex justify-center gap-6 pt-4 border-t border-slate-200 text-sm font-semibold">
              <Link to="/booking" className="text-teal-700 hover:underline">Book Another Voyage</Link>
              <Link to="/" className="text-slate-700 hover:text-slate-950 hover:underline">Return Home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
