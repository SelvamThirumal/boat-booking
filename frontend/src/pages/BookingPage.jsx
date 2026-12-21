import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Anchor,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';
import api, { formatCurrency, resolveAssetUrl } from '../services/api';
import { getPackageRideMedia } from '../config/themeAssets';
import SectionHeading from '../components/SectionHeading';
import LoadingSpinner from '../components/LoadingSpinner';

function getTodayDateString() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [initialLoading, setInitialLoading] = useState(true);
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [slots, setSlots] = useState([]);
  const [boats, setBoats] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [bookingNotificationStatus, setBookingNotificationStatus] = useState(null);

  const [form, setForm] = useState({
    destination_id: searchParams.get('destination_id') || '',
    package_id: searchParams.get('package_id') || '',
    booking_date: searchParams.get('date') || getTodayDateString(),
    schedule_id: '',
    boat_id: searchParams.get('boat_id') || '',
    passenger_count: Number(searchParams.get('guests')) || 2,
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    special_requests: '',
    payment_option: 'full',
    payment_method: 'razorpay_upi',
  });

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  // Sandbox Razorpay Test Modal State
  const [sandboxModal, setSandboxModal] = useState(null);

  useEffect(() => {
    async function loadMasterData() {
      try {
        const [destRes, pkgRes] = await Promise.all([
          api.get('/destinations'),
          api.get('/packages'),
        ]);
        const destList = destRes.data.destinations || [];
        const pkgList = pkgRes.data.packages || [];
        setDestinations(destList);
        setPackages(pkgList);

        setForm((prev) => {
          const matchedPkg =
            pkgList.find((p) => String(p.id) === String(prev.package_id)) ||
            pkgList.find((p) => p.destinations?.some((d) => String(d.id) === String(prev.destination_id))) ||
            pkgList[0];
          const nextDest =
            prev.destination_id ||
            (matchedPkg?.destinations?.[0] ? String(matchedPkg.destinations[0].id) : '') ||
            (destList[0] ? String(destList[0].id) : '');
          return {
            ...prev,
            destination_id: nextDest,
            package_id: matchedPkg ? String(matchedPkg.id) : '',
          };
        });
      } catch (err) {
        setErrorMsg('Unable to load destinations and packages from database.');
      } finally {
        setInitialLoading(false);
      }
    }
    loadMasterData();
  }, []);

  // Fetch live MySQL availability whenever package, date, guests, or schedule changes
  useEffect(() => {
    if (!form.package_id || !form.booking_date) return;
    let active = true;
    async function fetchAvailability() {
      setAvailabilityLoading(true);
      setErrorMsg('');
      try {
        const params = new URLSearchParams({
          package_id: form.package_id,
          booking_date: form.booking_date,
          passenger_count: String(form.passenger_count || 1),
        });
        if (form.schedule_id) params.set('schedule_id', form.schedule_id);
        const { data } = await api.get(`/availability?${params.toString()}`);
        if (!active) return;
        setSlots(data.slots || []);
        setBoats(data.boats || []);
      } catch (err) {
        if (!active) return;
        setErrorMsg(err.response?.data?.message || 'Could not fetch live availability');
        setSlots([]);
        setBoats([]);
      } finally {
        if (active) setAvailabilityLoading(false);
      }
    }
    fetchAvailability();
    return () => {
      active = false;
    };
  }, [form.package_id, form.booking_date, form.passenger_count, form.schedule_id]);

  const selectedPackage = useMemo(
    () => packages.find((p) => String(p.id) === String(form.package_id)),
    [packages, form.package_id]
  );

  const selectedRideMedia = useMemo(
    () => getPackageRideMedia(selectedPackage),
    [selectedPackage]
  );

  const selectedDestination = useMemo(
    () => destinations.find((d) => String(d.id) === String(form.destination_id)),
    [destinations, form.destination_id]
  );

  const selectedSlot = useMemo(
    () => slots.find((s) => String(s.id) === String(form.schedule_id)),
    [slots, form.schedule_id]
  );

  const selectedBoat = useMemo(
    () => boats.find((b) => String(b.id) === String(form.boat_id)),
    [boats, form.boat_id]
  );

  const fareBreakdown = useMemo(() => {
    const guests = Math.max(1, Number(form.passenger_count) || 1);
    const pkgBase = selectedPackage ? Number(selectedPackage.base_price) * guests : 0;
    const boatFee = selectedBoat
      ? selectedBoat.price_type === 'per_boat'
        ? Number(selectedBoat.base_price)
        : Number(selectedBoat.base_price) * guests
      : 0;
    const subtotal = pkgBase + boatFee;
    const discount = appliedCoupon ? Number(appliedCoupon.discount_amount) : 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * 0.05 * 100) / 100;
    const total = Math.round((taxable + tax) * 100) / 100;
    const payableNow =
      form.payment_option === 'advance' ? Math.round(total * 0.3 * 100) / 100 : total;
    const balanceLater = Math.round((total - payableNow) * 100) / 100;

    return { pkgBase, boatFee, subtotal, discount, tax, total, payableNow, balanceLater };
  }, [selectedPackage, selectedBoat, form.passenger_count, appliedCoupon, form.payment_option]);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        order_amount: fareBreakdown.subtotal,
      });
      setAppliedCoupon(data.coupon);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || 'Invalid coupon code');
    }
  };

  const canProceedStep1 =
    Boolean(form.destination_id) &&
    Boolean(form.package_id) &&
    Boolean(form.booking_date) &&
    Boolean(form.schedule_id) &&
    selectedSlot?.is_available;

  const canProceedStep2 =
    Boolean(form.boat_id) &&
    selectedBoat?.is_available &&
    form.passenger_count >= (selectedPackage?.min_passengers || 1) &&
    form.passenger_count <= Math.min(selectedPackage?.max_passengers || 28, selectedBoat?.capacity || 28);

  const handleStep3Checkout = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBookingNotificationStatus(null);
    setProcessingPayment(true);

    try {
      const { data: bookingRes } = await api.post('/bookings', {
        destination_id: Number(form.destination_id),
        package_id: Number(form.package_id),
        schedule_id: Number(form.schedule_id),
        boat_id: Number(form.boat_id),
        booking_date: form.booking_date,
        passenger_count: Number(form.passenger_count),
        customer_name: form.customer_name,
        customer_email: form.customer_email,
        customer_phone: form.customer_phone,
        special_requests: form.special_requests,
        coupon_code: appliedCoupon ? appliedCoupon.code : null,
        payment_option: form.payment_option,
      });

      const booking = bookingRes.booking;
      const adminWhatsAppStatus = bookingRes.notification?.admin_whatsapp || 'unknown';
      setBookingNotificationStatus(adminWhatsAppStatus);

      const { data: orderRes } = await api.post('/payments/create-order', {
        booking_id: booking.id,
        payment_option: form.payment_option,
      });

      const order = orderRes.order;

      if (order.mode === 'razorpay_live_test') {
        const scriptOk = await loadRazorpayScript();
        if (!scriptOk) {
          throw new Error('Failed to load Razorpay Checkout SDK.');
        }

        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'Jack Sparrow Boating Adventure',
          description: `${selectedPackage?.name} (${booking.booking_code})`,
          order_id: order.orderId,
          prefill: {
            name: form.customer_name,
            email: form.customer_email || undefined,
            contact: form.customer_phone,
          },
          theme: { color: '#0D9488' },
          handler: async (response) => {
            try {
              await api.post('/payments/verify', {
                booking_id: booking.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                payment_method: form.payment_method,
              });
              navigate(`/booking/confirmation/${booking.booking_code}`, {
                state: { adminWhatsAppStatus },
              });
            } catch (verifyErr) {
              setErrorMsg(
                verifyErr.response?.data?.message || 'Payment verification failed. Contact support.'
              );
              setProcessingPayment(false);
            }
          },
          modal: {
            ondismiss: () => setProcessingPayment(false),
          },
        });
        rzp.open();
      } else {
        // Test-mode interactive Razorpay simulator with real backend HMAC signature verification
        setSandboxModal({ booking, order, adminWhatsAppStatus });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Unable to process booking');
      setProcessingPayment(false);
    }
  };

  const handleSandboxSuccess = async () => {
    if (!sandboxModal) return;
    setProcessingPayment(true);
    try {
      const { booking, order, adminWhatsAppStatus } = sandboxModal;
      const { data: sigData } = await api.post('/payments/test-signature', {
        razorpay_order_id: order.orderId,
      });

      await api.post('/payments/verify', {
        booking_id: booking.id,
        razorpay_order_id: sigData.razorpay_order_id,
        razorpay_payment_id: sigData.razorpay_payment_id,
        razorpay_signature: sigData.razorpay_signature,
        payment_method: form.payment_method,
      });

      setSandboxModal(null);
      navigate(`/booking/confirmation/${booking.booking_code}`, {
        state: { adminWhatsAppStatus },
      });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Payment verification failed');
      setSandboxModal(null);
    } finally {
      setProcessingPayment(false);
    }
  };

  if (initialLoading) return <div className="pt-28"><LoadingSpinner fullScreen /></div>;

  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Online Reservation"
          title="Book Your Backwater Boat"
          subtitle="Real-time slot & vessel locking backed by MySQL transactions and verified Razorpay checkout."
        />

        {/* Stepper Header */}
        <div className="frosted-panel mx-auto mt-10 flex max-w-2xl items-center justify-between px-6 py-4">
          {[
            { num: 1, label: 'Schedule' },
            { num: 2, label: 'Tickets & Boat' },
            { num: 3, label: 'Payment' },
          ].map((s, idx) => (
            <div key={s.num} className="flex flex-1 items-center">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
                    step > s.num
                      ? 'bg-teal-600 text-white'
                      : step === s.num
                      ? 'bg-teal-600 text-white ring-4 ring-teal-500/20'
                      : 'border border-slate-300 bg-slate-100 text-slate-600'
                  }`}
                >
                  {step > s.num ? <Check className="h-4 w-4" /> : s.num}
                </div>
                <span className={`text-sm font-semibold ${step >= s.num ? 'text-slate-950' : 'text-slate-500'}`}>
                  {s.label}
                </span>
              </div>
              {idx < 2 && (
                <div className={`mx-4 h-0.5 flex-1 ${step > s.num ? 'bg-teal-600' : 'bg-slate-200'}`} />
              )}
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="mx-auto mt-6 flex max-w-4xl items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-700 shadow-lg">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}
        {bookingNotificationStatus && (
          <div
            className={`mx-auto mt-4 max-w-4xl rounded-2xl border px-5 py-3.5 text-sm ${
              bookingNotificationStatus === 'sent'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {bookingNotificationStatus === 'sent'
              ? 'Your booking is saved in the admin dashboard and the admin was notified on WhatsApp.'
              : bookingNotificationStatus === 'not_configured'
              ? 'Your booking is saved in the admin dashboard. Automatic WhatsApp notifications still need server configuration.'
              : 'Your booking is saved in the admin dashboard, but the WhatsApp notification could not be sent.'}
          </div>
        )}

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left Main Step Content */}
          <div className="lg:col-span-8">
            {step === 1 && (
              <div className="frosted-card p-6 sm:p-8 space-y-6">
                <h2 className="font-display text-3xl font-bold text-slate-950">Step 1: Choose Route, Date & Slot</h2>

                {selectedPackage && (
                  <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-sand-50 sm:grid-cols-12">
                    <div className="relative h-44 overflow-hidden sm:col-span-5 sm:h-full sm:min-h-[150px]">
                      <img
                        src={selectedRideMedia.imageUrl}
                        alt={selectedPackage.name}
                        onError={(e) => {
                          if (e.currentTarget.src !== selectedRideMedia.fallbackUrl) {
                            e.currentTarget.src = selectedRideMedia.fallbackUrl;
                          }
                        }}
                        className="h-full w-full scale-[1.01] object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-teal-800 shadow">
                        {selectedRideMedia.vesselLabel}
                      </span>
                    </div>
                    <div className="flex flex-col justify-center p-4 sm:col-span-7 sm:p-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                        Selected Ride Preview
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-bold text-slate-950">
                        {selectedPackage.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">
                        {selectedRideMedia.routeCaption}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-950">
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1">
                          <Clock className="h-3.5 w-3.5 text-teal-700" />
                          {selectedPackage.duration_minutes} mins
                        </span>
                        <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-teal-800">
                          {formatCurrency(selectedPackage.base_price)} / guest
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-teal-800">
                      1. Select Destination
                    </label>
                    <select
                      value={form.destination_id}
                      onChange={(e) => {
                        setForm({ ...form, destination_id: e.target.value, schedule_id: '' });
                      }}
                      className="input-field"
                    >
                      {destinations.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-teal-800">
                      2. Select Boating Package
                    </label>
                    <select
                      value={form.package_id}
                      onChange={(e) =>
                        setForm({ ...form, package_id: e.target.value, schedule_id: '', boat_id: '' })
                      }
                      className="input-field"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({formatCurrency(p.base_price)}/guest)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-teal-800">
                      3. Select Voyage Date
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-teal-700" />
                      <input
                        type="date"
                        min={getTodayDateString()}
                        value={form.booking_date}
                        onChange={(e) => setForm({ ...form, booking_date: e.target.value, schedule_id: '' })}
                        className="input-field !pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-teal-800">
                      Initial Guest Count
                    </label>
                    <div className="relative">
                      <Users className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-teal-700" />
                      <input
                        type="number"
                        min={selectedPackage?.min_passengers || 1}
                        max={selectedPackage?.max_passengers || 28}
                        value={form.passenger_count}
                        onChange={(e) =>
                          setForm({ ...form, passenger_count: Math.max(1, Number(e.target.value)) })
                        }
                        className="input-field !pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-teal-800">
                    4. Available Departure Time Slots
                  </label>
                  {availabilityLoading ? (
                    <LoadingSpinner label="Checking live MySQL slot availability..." />
                  ) : slots.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-sand-50 p-4 text-sm text-slate-700">
                      No scheduled departure slots found for this date.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {slots.map((slot) => {
                        const isSelected = String(form.schedule_id) === String(slot.id);
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={!slot.is_available}
                            onClick={() => setForm({ ...form, schedule_id: String(slot.id) })}
                            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                              !slot.is_available
                                ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-60'
                                : isSelected
                                ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/20'
                                : 'border-slate-200 bg-white hover:border-teal-500'
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-1.5 font-bold text-slate-950">
                                <Clock className="h-4 w-4 text-teal-700" />
                                {slot.slot_label}
                              </div>
                              <p className="mt-1 text-xs text-slate-700">
                                {slot.is_available
                                  ? `${slot.remaining_seats} seats available`
                                  : slot.unavailable_reason}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                slot.is_available
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {slot.is_available ? 'Available' : 'Unavailable'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={!canProceedStep1}
                    onClick={() => setStep(2)}
                    className="btn-primary"
                  >
                    Continue to Select Boat
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="frosted-card p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-3xl font-bold text-slate-950">Step 2: Select Boat & Guests</h2>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Change Schedule
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-sand-50 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-teal-800">
                      Number of Passengers
                    </label>
                    <p className="text-xs text-slate-700">
                      Package allows {selectedPackage?.min_passengers} – {selectedPackage?.max_passengers} guests
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          passenger_count: Math.max(selectedPackage?.min_passengers || 1, prev.passenger_count - 1),
                        }))
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white font-bold text-slate-950 hover:bg-teal-600 hover:text-white hover:border-teal-600 transition"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold text-slate-950">{form.passenger_count}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          passenger_count: Math.min(selectedPackage?.max_passengers || 28, prev.passenger_count + 1),
                        }))
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white font-bold text-slate-950 hover:bg-teal-600 hover:text-white hover:border-teal-600 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-teal-800">
                    Choose Available Vessel for {selectedSlot?.slot_label}
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {boats.map((boat) => {
                      const isSelected = String(form.boat_id) === String(boat.id);
                      return (
                        <button
                          key={boat.id}
                          type="button"
                          disabled={!boat.is_available}
                          onClick={() => setForm({ ...form, boat_id: String(boat.id) })}
                          className={`flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                            !boat.is_available
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-60'
                              : isSelected
                              ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/20'
                              : 'border-slate-200 bg-white hover:border-teal-500'
                          }`}
                        >
                          <div className="relative h-36 w-full overflow-hidden">
                            <img
                              src={resolveAssetUrl(boat.image_url)}
                              alt={boat.name}
                              className="h-full w-full scale-[1.01] object-cover"
                            />
                            <span className="absolute left-3 top-3 rounded-full bg-white/95 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-950 shadow-sm">
                              {boat.category}
                            </span>
                            {!boat.is_available && (
                              <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                {boat.unavailable_reason}
                              </span>
                            )}
                          </div>
                          <div className="p-4">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-display text-xl font-bold text-slate-950">{boat.name}</h4>
                              <span className="text-xs font-bold text-teal-700">
                                {formatCurrency(boat.base_price)}
                                {boat.price_type === 'per_boat' ? ' / charter' : ' / guest'}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-700">
                              Capacity: {boat.capacity} • Remaining in slot: {boat.remaining_seats}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <button type="button" onClick={() => setStep(1)} className="btn-outline">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!canProceedStep2}
                    onClick={() => setStep(3)}
                    className="btn-primary"
                  >
                    Continue to Payment
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <form onSubmit={handleStep3Checkout} className="frosted-card p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-3xl font-bold text-slate-950">Step 3: Guest Details & Payment</h2>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Change Boat
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-teal-800">Full Name *</label>
                    <input
                      required
                      value={form.customer_name}
                      onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                      placeholder="Primary guest full name"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-teal-800">Mobile Number *</label>
                    <input
                      required
                      value={form.customer_phone}
                      onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                      placeholder="10-digit WhatsApp / mobile number"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-teal-800">Email Address (Optional)</label>
                  <input
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                    placeholder="For an optional email confirmation"
                    className="input-field"
                  />
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  Your name, phone number, and booking details will be shared with our booking team to manage this reservation.
                </p>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-teal-800">Special Requests (Optional)</label>
                  <input
                    value={form.special_requests}
                    onChange={(e) => setForm({ ...form, special_requests: e.target.value })}
                    placeholder="Child life jackets, senior boarding help, celebration notes..."
                    className="input-field"
                  />
                </div>

                {/* Coupon Box */}
                <div className="rounded-2xl border border-dashed border-teal-400 bg-teal-50/70 p-4">
                  <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-teal-800">
                    <TicketPercent className="h-4 w-4" /> Have a Promo Coupon?
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Try LAGOON15 or FAMILY300"
                      className="input-field !py-2.5 uppercase font-mono"
                    />
                    <button type="button" onClick={handleApplyCoupon} className="btn-primary !py-2.5 shrink-0">
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="mt-1.5 text-xs font-medium text-rose-700">{couponError}</p>}
                  {appliedCoupon && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Applied {appliedCoupon.code} — Saving {formatCurrency(appliedCoupon.discount_amount)}!
                    </p>
                  )}
                </div>

                {/* Payment Option */}
                <div>
                  <label className="mb-2.5 block text-xs font-bold uppercase text-teal-800">
                    Select Payment Plan
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, payment_option: 'full' })}
                      className={`rounded-2xl border p-4 text-left transition ${
                        form.payment_option === 'full'
                          ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/20'
                          : 'border-slate-200 bg-white hover:border-teal-500'
                      }`}
                    >
                      <p className="font-bold text-slate-950">Full Payment (100%)</p>
                      <p className="mt-1 text-xs text-slate-700">Pay {formatCurrency(fareBreakdown.total)} now — zero balance at jetty</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, payment_option: 'advance' })}
                      className={`rounded-2xl border p-4 text-left transition ${
                        form.payment_option === 'advance'
                          ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/20'
                          : 'border-slate-200 bg-white hover:border-teal-500'
                      }`}
                    >
                      <p className="font-bold text-slate-950">Advance Booking (30%)</p>
                      <p className="mt-1 text-xs text-slate-700">
                        Pay {formatCurrency(Math.round(fareBreakdown.total * 0.3 * 100) / 100)} now, rest at jetty
                      </p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase text-teal-800">
                    Payment Method (Razorpay Secure Gateway)
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'razorpay_upi', label: 'UPI / GPay / PhonePe' },
                      { id: 'razorpay_card', label: 'Credit / Debit Card' },
                      { id: 'razorpay_netbanking', label: 'NetBanking' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setForm({ ...form, payment_method: m.id })}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          form.payment_method === m.id
                            ? 'border-teal-600 bg-teal-600 text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-teal-500'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <button type="button" onClick={() => setStep(2)} className="btn-outline">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button type="submit" disabled={processingPayment} className="btn-primary !px-8 !py-3.5">
                    <Lock className="h-4 w-4" />
                    {processingPayment
                      ? 'Initiating Razorpay...'
                      : `Pay ${formatCurrency(fareBreakdown.payableNow)} Securely`}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Fare & Voyage Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="frosted-card sticky top-28 p-6 text-slate-950">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700">
                <Anchor className="h-4 w-4" /> Voyage Summary
              </div>

              {selectedPackage && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-sand-50">
                  <div className="relative h-40 w-full overflow-hidden">
                    <img
                      src={selectedRideMedia.imageUrl}
                      alt={selectedPackage.name}
                      onError={(e) => {
                        if (e.currentTarget.src !== selectedRideMedia.fallbackUrl) {
                          e.currentTarget.src = selectedRideMedia.fallbackUrl;
                        }
                      }}
                      className="h-full w-full scale-[1.01] object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-teal-800 shadow">
                      {selectedRideMedia.vesselLabel}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="font-bold text-sm text-slate-950">{selectedPackage.name}</p>
                    <p className="mt-0.5 text-xs font-medium text-teal-700">{selectedDestination?.name}</p>
                  </div>
                </div>
              )}

              <div className="mt-5 space-y-2.5 text-xs text-slate-700 border-b border-slate-200 pb-4">
                <div className="flex justify-between">
                  <span>Date</span>
                  <span className="font-semibold text-slate-950">{form.booking_date}</span>
                </div>
                <div className="flex justify-between">
                  <span>Departure Slot</span>
                  <span className="font-semibold text-slate-950">{selectedSlot?.slot_label || 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Vessel</span>
                  <span className="font-semibold text-slate-950">{selectedBoat?.name || 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Passengers</span>
                  <span className="font-semibold text-slate-950">{form.passenger_count} Guests</span>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-700">
                  <span>Package Fare ({form.passenger_count}x)</span>
                  <span className="font-medium text-slate-950">{formatCurrency(fareBreakdown.pkgBase)}</span>
                </div>
                {selectedBoat && (
                  <div className="flex justify-between text-slate-700">
                    <span>Boat Fee ({selectedBoat.category})</span>
                    <span className="font-medium text-slate-950">{formatCurrency(fareBreakdown.boatFee)}</span>
                  </div>
                )}
                {fareBreakdown.discount > 0 && (
                  <div className="flex justify-between font-medium text-emerald-700">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>-{formatCurrency(fareBreakdown.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-700">
                  <span>GST & Marine Tax (5%)</span>
                  <span className="font-medium text-slate-950">{formatCurrency(fareBreakdown.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-950">
                  <span>Total Fare</span>
                  <span>{formatCurrency(fareBreakdown.total)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-teal-700">
                  <span>Payable Online ({form.payment_option === 'advance' ? '30%' : '100%'})</span>
                  <span>{formatCurrency(fareBreakdown.payableNow)}</span>
                </div>
                {fareBreakdown.balanceLater > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-amber-700">
                    <span>Due at Boarding Jetty</span>
                    <span>{formatCurrency(fareBreakdown.balanceLater)}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-sand-50 p-3 text-[11px] text-slate-700">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" />
                <span>Verified Razorpay payment confirmation required before slot confirmation.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Razorpay Test Mode Interactive Verification Modal */}
      {sandboxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="frosted-card w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-teal-300" />
                <div>
                  <p className="text-sm font-bold">Razorpay Test Mode</p>
                  <p className="text-[11px] text-slate-300">Order: {sandboxModal.order.orderId}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSandboxModal(null);
                  setProcessingPayment(false);
                }}
                className="text-slate-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {selectedPackage && (
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={selectedRideMedia.imageUrl}
                      alt={selectedPackage.name}
                      onError={(e) => {
                        if (e.currentTarget.src !== selectedRideMedia.fallbackUrl) {
                          e.currentTarget.src = selectedRideMedia.fallbackUrl;
                        }
                      }}
                      className="h-full w-full scale-[1.01] object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-950">{selectedPackage.name}</p>
                    <p className="text-[11px] font-semibold text-teal-700">{selectedRideMedia.vesselLabel}</p>
                  </div>
                </div>
              )}
              <div className="rounded-2xl border border-slate-200 bg-sand-50 p-4 text-center">
                <p className="text-xs font-semibold uppercase text-teal-700">Payable Amount</p>
                <p className="mt-1 font-display text-4xl font-bold text-slate-950">
                  {formatCurrency(sandboxModal.order.amount_inr)}
                </p>
                <p className="mt-1 text-xs text-slate-700">Booking Ref: {sandboxModal.booking.booking_code}</p>
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                Simulate Razorpay Test Payment completion. Clicking &ldquo;Complete Test Payment&rdquo; generates a signed HMAC-SHA256 payment signature verified securely by the Express backend.
              </p>
              <div className="grid gap-2.5">
                <button
                  type="button"
                  onClick={handleSandboxSuccess}
                  disabled={processingPayment}
                  className="btn-primary w-full justify-center"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Complete Test Payment ({formatCurrency(sandboxModal.order.amount_inr)})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSandboxModal(null);
                    setProcessingPayment(false);
                    setErrorMsg('Payment was cancelled before verification. Booking remains unpaid.');
                  }}
                  className="btn-outline w-full justify-center !border-rose-300 !text-rose-700 hover:!bg-rose-50 hover:!text-rose-800"
                >
                  Simulate Payment Failure / Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
