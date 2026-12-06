import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Download, Eye, ShieldCheck, User, XCircle } from 'lucide-react';
import api, { API_BASE_URL, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MyBookingsPage() {
  const { user, refreshUserProfile } = useAuth();
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    city: user?.city || '',
  });
  const [statusMsg, setStatusMsg] = useState('');

  async function loadBookings() {
    setLoading(true);
    try {
      const { data } = await api.get('/users/bookings');
      setBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        full_name: user.full_name || '',
        phone: user.phone || '',
        city: user.city || '',
      });
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const { data } = await api.put('/users/profile', profileForm);
      setStatusMsg(data.message);
      await refreshUserProfile();
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleCancelBooking = async (bookingCode) => {
    if (!window.confirm(`Are you sure you want to cancel booking ${bookingCode}?`)) return;
    try {
      const { data } = await api.post(`/bookings/${bookingCode}/cancel`, {
        reason: 'Cancelled from guest dashboard',
      });
      setStatusMsg(data.message);
      await loadBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to cancel this booking');
    }
  };

  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="frosted-card flex flex-col justify-between gap-4 p-8 text-slate-950 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Guest Dashboard</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-slate-950 sm:text-4xl">Welcome, {user?.full_name}</h1>
            <p className="mt-1 text-sm text-slate-700">{user?.email} • {user?.phone}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('bookings')}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                tab === 'bookings' ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white text-slate-800 hover:border-teal-500'
              }`}
            >
              <Calendar className="mr-1.5 inline h-3.5 w-3.5" />
              My Bookings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                tab === 'profile' ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white text-slate-800 hover:border-teal-500'
              }`}
            >
              <User className="mr-1.5 inline h-3.5 w-3.5" />
              Edit Profile
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800 shadow">
            {statusMsg}
          </div>
        )}

        {tab === 'bookings' ? (
          loading ? (
            <LoadingSpinner />
          ) : bookings.length === 0 ? (
            <div className="frosted-card mt-10 p-12 text-center">
              <h3 className="font-display text-2xl font-bold text-slate-950">No voyages booked yet</h3>
              <p className="mt-2 text-sm text-slate-700">Explore our mangrove cruises and Paradise Beach transfers.</p>
              <Link to="/booking" className="btn-primary mt-6">Book Your Boat</Link>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="frosted-card flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-950 border border-slate-200 bg-sand-50 px-2.5 py-1 rounded-md">
                        {b.booking_code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          b.booking_status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.booking_status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {b.booking_status}
                      </span>
                      <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-teal-800">
                        Payment: {b.payment_status}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-slate-950">{b.package_name}</h3>
                    <p className="text-xs text-slate-700">
                      {b.destination_name} • {b.boat_name} • {b.booking_date} ({b.slot_label}) • {b.passenger_count} Guests
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="mr-3 text-right">
                      <p className="text-sm font-bold text-slate-950">{formatCurrency(b.total_amount)}</p>
                      <p className="text-xs font-semibold text-teal-700">Paid: {formatCurrency(b.paid_amount)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="btn-outline !py-2 !px-3.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5 text-teal-700" /> Details
                    </button>
                    {b.payment_status !== 'unpaid' && (
                      <a
                        href={`${API_BASE_URL}/bookings/${b.booking_code}/invoice`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary !py-2 !px-3.5 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" /> Invoice
                      </a>
                    )}
                    {b.booking_status !== 'cancelled' && b.booking_status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(b.booking_code)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <form onSubmit={handleProfileSave} className="frosted-card mt-8 max-w-xl p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-slate-950">Update Personal Profile</h2>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-teal-800">Full Name</label>
              <input
                required
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-teal-800">Phone Number</label>
              <input
                required
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-teal-800">City</label>
              <input
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary">
              <ShieldCheck className="h-4 w-4" /> Save Profile Changes
            </button>
          </form>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="frosted-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-2xl font-bold text-slate-950">
                Booking {selectedBooking.booking_code}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-sm font-semibold text-teal-700 hover:text-slate-950"
              >
                Close
              </button>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <p><strong className="text-slate-950">Package:</strong> {selectedBooking.package_name}</p>
              <p><strong className="text-slate-950">Destination:</strong> {selectedBooking.destination_name}</p>
              <p><strong className="text-slate-950">Boat:</strong> {selectedBooking.boat_name} ({selectedBooking.boat_category})</p>
              <p><strong className="text-slate-950">Date & Slot:</strong> {selectedBooking.booking_date} • {selectedBooking.slot_label}</p>
              <p><strong className="text-slate-950">Guests:</strong> {selectedBooking.passenger_count}</p>
              <p><strong className="text-slate-950">Total Fare:</strong> {formatCurrency(selectedBooking.total_amount)}</p>
              <p><strong className="text-slate-950">Paid Online:</strong> {formatCurrency(selectedBooking.paid_amount)}</p>
              <p><strong className="text-slate-950">Due at Jetty:</strong> {formatCurrency(selectedBooking.due_amount)}</p>
              <p><strong className="text-slate-950">Status:</strong> {selectedBooking.booking_status} / {selectedBooking.payment_status}</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Link
                to={`/booking/confirmation/${selectedBooking.booking_code}`}
                className="btn-primary !py-2 text-xs"
              >
                Full Confirmation View
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
