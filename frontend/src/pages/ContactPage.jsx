import { useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import api, { GOOGLE_MAPS_EMBED_URL, GOOGLE_MAPS_URL, WHATSAPP_NUMBER } from '../services/api';
import SectionHeading from '../components/SectionHeading';
import { HorizontalParallaxTrack, ParallaxWaveAccent } from '../components/HorizontalParallax';

export default function ContactPage() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/contact', form);
      setStatus({ type: 'success', text: data.message });
      setForm({ full_name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Unable to submit message' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative pt-28 pb-20 overflow-x-clip">
      <ParallaxWaveAccent direction="right" variant="dark" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HorizontalParallaxTrack direction="left" distance={18} pointerStrength={6}>
          <SectionHeading
            eyebrow="Contact Us"
            title="We Are Here at the Jetty"
            subtitle="Have questions about group charters, Paradise Beach timings, or private sunset cruises? Reach out anytime."
          />
        </HorizontalParallaxTrack>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <HorizontalParallaxTrack direction="left" distance={20} pointerStrength={7} className="space-y-4 lg:col-span-5">
            {[
              {
                icon: MapPin,
                title: 'Boarding Jetty Location',
                value: 'Chunnambar Backwater Creek, Cuddalore Main Road, Ariyankuppam, Puducherry 605007',
                href: GOOGLE_MAPS_URL,
              },
              {
                icon: Phone,
                title: 'Phone & WhatsApp Booking Desk',
                value: 'Call: +91 91762 78176 • WhatsApp: +91 94422 58176 / +91 96263 87980',
              },
              {
                icon: Mail,
                title: 'Concierge Email',
                value: 'hello@azurelagoon.in',
              },
              {
                icon: Clock,
                title: 'Operating Hours',
                value: 'Open Daily: 07:30 AM – 06:30 PM (Weather Permitting)',
              },
            ].map((item) =>
              item.href ? (
                <a
                  key={item.title}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="frosted-panel flex items-start gap-4 p-5 transition hover:border-teal-500/60"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-950">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-700">{item.value}</p>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                      Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </a>
              ) : (
                <div key={item.title} className="frosted-panel flex items-start gap-4 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-950">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-700">{item.value}</p>
                  </div>
                </div>
              )
            )}

            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-navy w-full justify-center"
            >
              <MapPin className="h-4 w-4" />
              View Location on Google Maps
            </a>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hello Jack Sparrow Boating Adventure! I have a question regarding boating packages.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-lg hover:bg-emerald-500 transition"
            >
              <MessageCircle className="h-5 w-5" />
              Chat Instantly on WhatsApp
            </a>
          </HorizontalParallaxTrack>

          <HorizontalParallaxTrack direction="right" distance={20} pointerStrength={-7} className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="frosted-card p-8 space-y-5">
              <h2 className="font-display text-3xl font-bold text-slate-950">Send a Direct Message</h2>
              {status.text && (
                <div
                  className={`rounded-xl p-3.5 text-sm font-medium ${
                    status.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {status.text}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  placeholder="Full Name *"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="input-field"
                />
                <input
                  required
                  type="email"
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  placeholder="Phone / WhatsApp"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
                <input
                  required
                  placeholder="Subject *"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="input-field"
                />
              </div>

              <textarea
                required
                rows={5}
                placeholder="Write your inquiry..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="input-field"
              />

              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </HorizontalParallaxTrack>
        </div>

        {/* Interactive Google Map */}
        <div className="mt-12 frosted-card overflow-hidden p-4 sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-950">Our Location Map</h2>
              <p className="text-xs text-slate-600">
                Jack Sparrow Boating Adventure • Find directions directly on Google Maps
              </p>
            </div>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
            >
              Open Full Map <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <div className="h-80 w-full overflow-hidden rounded-2xl border border-slate-200 sm:h-96">
            <iframe
              title="Jack Sparrow Boating Adventure Google Map"
              src={GOOGLE_MAPS_EMBED_URL}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </div>
  );
}
