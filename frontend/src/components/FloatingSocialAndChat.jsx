import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Anchor,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MessageCircle,
  Phone,
  Send,
  Ship,
  Users,
  X,
} from 'lucide-react';
import api, {
  buildAdminWhatsAppUrl,
  FACEBOOK_URL,
  formatCurrency,
  INSTAGRAM_URL,
} from '../services/api';

function getTodayISTDate() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M13.5 21v-7.8h2.6l.4-3h-3V8.3c0-.9.3-1.5 1.5-1.5h1.6V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.6v3h2.6V21h3.3z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M7.8 3h8.4A4.8 4.8 0 0 1 21 7.8v8.4a4.8 4.8 0 0 1-4.8 4.8H7.8A4.8 4.8 0 0 1 3 16.2V7.8A4.8 4.8 0 0 1 7.8 3zm0 1.8A3 3 0 0 0 4.8 7.8v8.4a3 3 0 0 0 3 3h8.4a3 3 0 0 0 3-3V7.8a3 3 0 0 0-3-3H7.8zm9.1 1.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2zM12 7.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 1.8A2.7 2.7 0 1 0 14.7 12 2.7 2.7 0 0 0 12 9.3z" />
    </svg>
  );
}

export default function FloatingSocialAndChat() {
  const [chatOpen, setChatOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [capturedPhone, setCapturedPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const [activeTab, setActiveTab] = useState('boats'); // 'boats' | 'slots' | 'chat'
  const [boats, setBoats] = useState([]);
  const [packages, setPackages] = useState([]);
  const [selectedPkgId, setSelectedPkgId] = useState('');
  const [slotDate, setSlotDate] = useState(getTodayISTDate);
  const [slots, setSlots] = useState([]);
  const [loadingFleet, setLoadingFleet] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([]);

  const isUnlocked = Boolean(capturedPhone);

  // Load admin fleet & packages once chatbot is unlocked
  useEffect(() => {
    if (!isUnlocked) return;
    let active = true;

    async function loadAdminFleet() {
      setLoadingFleet(true);
      try {
        const [boatsRes, pkgsRes] = await Promise.all([
          api.get('/boats'),
          api.get('/packages'),
        ]);
        if (!active) return;
        const boatList = boatsRes.data.boats || [];
        const pkgList = pkgsRes.data.packages || [];
        setBoats(boatList);
        setPackages(pkgList);
        if (pkgList[0] && !selectedPkgId) {
          setSelectedPkgId(String(pkgList[0].id));
        }
      } catch (err) {
        console.error('Chatbot failed to fetch fleet/packages:', err);
      } finally {
        if (active) setLoadingFleet(false);
      }
    }

    loadAdminFleet();
    return () => {
      active = false;
    };
  }, [isUnlocked, selectedPkgId]);

  // Load live available slots for chosen package & date once unlocked
  useEffect(() => {
    if (!isUnlocked || !selectedPkgId || !slotDate) return;
    let active = true;

    async function loadSlots() {
      setLoadingSlots(true);
      try {
        const params = new URLSearchParams({
          package_id: selectedPkgId,
          booking_date: slotDate,
          passenger_count: '1',
        });
        const { data } = await api.get(`/availability?${params.toString()}`);
        if (active) setSlots(data.slots || []);
      } catch (err) {
        console.error('Chatbot failed to fetch slots:', err);
        if (active) setSlots([]);
      } finally {
        if (active) setLoadingSlots(false);
      }
    }

    loadSlots();
    return () => {
      active = false;
    };
  }, [isUnlocked, selectedPkgId, slotDate]);

  const handlePhoneUnlock = (e) => {
    e.preventDefault();
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setPhoneError('Please enter a valid 10-digit mobile / WhatsApp number.');
      return;
    }

    const formatted = phoneInput.trim();
    setPhoneError('');
    setCapturedPhone(formatted);

    setMessages([
      {
        id: 'welcome',
        sender: 'bot',
        text: `Thanks! Your number (${formatted}) has been sent to our Jetty Admin on WhatsApp. You can now explore live boat details, check available slots, or message us below.`,
      },
    ]);

    const leadMsg = [
      '*New AzureLagoon Chatbot Lead*',
      `Customer Phone: ${formatted}`,
      'Action: Unlocked Boat Fleet & Live Available Slots Assistant',
    ].join('\n');

    window.open(buildAdminWhatsAppUrl(leadMsg), '_blank', 'noopener,noreferrer');
  };

  const handleChatSend = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || !isUnlocked) return;

    const lower = trimmed.toLowerCase();
    const availableSlotCount = slots.filter((s) => s.is_available).length;
    let reply = `We have ${boats.length} active vessels and ${availableSlotCount} open departure slots on ${slotDate}. Switch tabs above to inspect boats/slots or click "Send to Admin WhatsApp" below.`;

    if (lower.includes('price') || lower.includes('cost') || lower.includes('rate')) {
      const sample = boats
        .slice(0, 3)
        .map((b) => `${b.name}: ${formatCurrency(b.base_price)} ${b.price_type === 'per_boat' ? '/ charter' : '/ person'}`)
        .join(' • ');
      reply = sample || reply;
    } else if (lower.includes('slot') || lower.includes('time') || lower.includes('avail')) {
      const openNames = slots
        .filter((s) => s.is_available)
        .map((s) => `${s.slot_label} (${s.remaining_seats} seats)`)
        .join(', ');
      reply = openNames
        ? `Available slots on ${slotDate}: ${openNames}.`
        : `No open slots found for ${slotDate}. Try choosing tomorrow's date in the Available Slots tab.`;
    } else if (lower.includes('boat') || lower.includes('fleet') || lower.includes('speed') || lower.includes('family')) {
      const boatSummary = boats.map((b) => `${b.name} (${b.category}, ${b.capacity} seats)`).join(' • ');
      reply = boatSummary || reply;
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: reply },
    ]);
    setChatInput('');
  };

  const resendPhoneWaUrl = buildAdminWhatsAppUrl(
    `*New AzureLagoon Chatbot Lead*\nCustomer Phone: ${capturedPhone}\nInquiry: Requesting boat & slot details`
  );

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 font-sans sm:bottom-6 sm:right-6">
      {/* Chatbot Panel */}
      {chatOpen && (
        <div
          role="dialog"
          aria-label="AzureLagoon Boating Concierge Chatbot"
          className="flex max-h-[calc(100vh-7.5rem)] w-[calc(100vw-2rem)] max-w-[385px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-950 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-navy-900 px-5 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-white shadow">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">AzureLagoon Concierge</p>
                <p className="text-[11px] text-teal-300">
                  {isUnlocked ? `Verified: ${capturedPhone}` : 'Phone required to unlock'}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close Chatbot"
              onClick={() => setChatOpen(false)}
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!isUnlocked ? (
            /* Phone-First Gate */
            <form onSubmit={handlePhoneUnlock} className="space-y-4 p-5">
              <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
                  <Lock className="h-3.5 w-3.5" /> Quick Step to Unlock
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  Enter your mobile or WhatsApp number first to unlock our live boat fleet details, today&apos;s available departure slots, and instant Admin WhatsApp support.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Your Mobile / WhatsApp Number *
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-teal-700" />
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="input-field !py-2.5 !pl-10"
                  />
                </div>
                {phoneError && <p className="mt-1.5 text-xs font-medium text-rose-600">{phoneError}</p>}
              </div>

              <button type="submit" className="btn-primary w-full justify-center !py-3">
                <MessageCircle className="h-4 w-4" />
                Unlock Fleet &amp; Notify Admin
              </button>
            </form>
          ) : (
            /* Unlocked Boat Details, Available Slots & Chat */
            <>
              <div className="flex border-b border-slate-200 bg-slate-50 px-3 pt-2 text-xs font-semibold">
                {[
                  { id: 'boats', label: 'Boat Details' },
                  { id: 'slots', label: 'Available Slots' },
                  { id: 'chat', label: 'Live Chat' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`flex-1 border-b-2 pb-2.5 pt-1 transition ${
                      activeTab === t.id
                        ? 'border-teal-600 text-teal-800'
                        : 'border-transparent text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeTab === 'boats' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Phone forwarded to Admin
                      </span>
                      <a
                        href={resendPhoneWaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 hover:underline"
                      >
                        WhatsApp Admin
                      </a>
                    </div>

                    {loadingFleet ? (
                      <p className="py-6 text-center text-xs text-slate-600">Loading active fleet...</p>
                    ) : boats.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-600">No active boats found.</p>
                    ) : (
                      boats.map((boat) => (
                        <div
                          key={boat.id}
                          className="rounded-2xl border border-slate-200 bg-sand-50 p-3.5 transition hover:border-teal-400"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-block rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-800 border border-teal-200">
                                {boat.category}
                              </span>
                              <h4 className="mt-1 text-sm font-bold text-slate-950">{boat.name}</h4>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-teal-800">
                                {formatCurrency(boat.base_price)}
                              </p>
                              <p className="text-[10px] text-slate-600">
                                {boat.price_type === 'per_boat' ? 'per charter' : 'per person'}
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-slate-700">
                            <span className="inline-flex items-center gap-1">
                              <Users className="h-3.5 w-3.5 text-teal-700" /> Up to {boat.capacity} guests
                            </span>
                            <Link
                              to={`/booking?boat_id=${boat.id}`}
                              onClick={() => setChatOpen(false)}
                              className="font-bold text-teal-700 hover:underline"
                            >
                              Book Boat →
                            </Link>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'slots' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase text-slate-600">
                          Package
                        </label>
                        <select
                          value={selectedPkgId}
                          onChange={(e) => setSelectedPkgId(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-950 focus:border-teal-600 focus:outline-none"
                        >
                          {packages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase text-slate-600">
                          Date
                        </label>
                        <div className="relative">
                          <Calendar className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-teal-700" />
                          <input
                            type="date"
                            min={getTodayISTDate()}
                            value={slotDate}
                            onChange={(e) => setSlotDate(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-8 pr-2 text-xs text-slate-950 focus:border-teal-600 focus:outline-none [color-scheme:light]"
                          />
                        </div>
                      </div>
                    </div>

                    {loadingSlots ? (
                      <p className="py-6 text-center text-xs text-slate-600">Checking live slots...</p>
                    ) : slots.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-600">
                        No slots scheduled for this date.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {slots.map((slot) => (
                          <div
                            key={slot.id}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-sand-50 px-3.5 py-2.5"
                          >
                            <div>
                              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-950">
                                <Clock className="h-3.5 w-3.5 text-teal-700" />
                                {slot.slot_label}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-600">
                                {slot.is_available
                                  ? `${slot.remaining_seats} seats open`
                                  : slot.unavailable_reason}
                              </p>
                            </div>
                            {slot.is_available ? (
                              <Link
                                to={`/booking?package_id=${selectedPkgId}&date=${slotDate}`}
                                onClick={() => setChatOpen(false)}
                                className="rounded-full bg-teal-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-teal-500"
                              >
                                Reserve
                              </Link>
                            ) : (
                              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700 border border-rose-200">
                                Full
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'chat' && (
                  <div className="space-y-2.5">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.sender === 'user'
                            ? 'ml-auto bg-teal-600 text-white'
                            : 'bg-slate-100 text-slate-900'
                        }`}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chat Footer Input & Quick WhatsApp */}
              {activeTab === 'chat' ? (
                <form
                  onSubmit={handleChatSend}
                  className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
                >
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about boats, prices, slots..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-950 focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white hover:bg-teal-500"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
                  <Link
                    to="/booking"
                    onClick={() => setChatOpen(false)}
                    className="inline-flex items-center gap-1 font-bold text-teal-800 hover:underline"
                  >
                    <Anchor className="h-3.5 w-3.5" /> Full Booking Page
                  </Link>
                  <a
                    href={resendPhoneWaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
                  >
                    <Ship className="h-3.5 w-3.5" /> Message Admin
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Floating Sticky Social & Chatbot Action Stack */}
      <div className="flex flex-col items-center gap-2.5">
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Follow AzureLagoon on Facebook"
          title="Facebook"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-lg ring-2 ring-white/80 transition hover:scale-110 sm:h-12 sm:w-12"
        >
          <FacebookIcon />
        </a>

        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Follow AzureLagoon on Instagram"
          title="Instagram"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-lg ring-2 ring-white/80 transition hover:scale-110 sm:h-12 sm:w-12"
        >
          <InstagramIcon />
        </a>

        <a
          href={buildAdminWhatsAppUrl(
            'Hello AzureLagoon Admin! I would like to inquire about boat bookings and available slots.'
          )}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          title="WhatsApp Admin"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg ring-2 ring-white/80 transition hover:scale-110 hover:bg-emerald-400 sm:h-12 sm:w-12"
        >
          <MessageCircle className="h-5 w-5" />
        </a>

        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          aria-label={chatOpen ? 'Close Boating Chatbot' : 'Open Boating Chatbot'}
          title="Boat & Slot Assistant"
          className="relative flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-teal-300 shadow-xl ring-2 ring-teal-300/80 transition hover:scale-110 hover:bg-navy-800 sm:h-13 sm:w-13"
        >
          {chatOpen ? <X className="h-5 w-5" /> : <Bot className="h-6 w-6" />}
          {!chatOpen && (
            <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-teal-400" />
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
