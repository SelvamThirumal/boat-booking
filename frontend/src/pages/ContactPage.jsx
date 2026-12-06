import { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import api, { WHATSAPP_NUMBER } from '../services/api';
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
              },
              {
                icon: Phone,
                title: 'Phone & Booking Helpline',
                value: '+91 98765 43210 / +91 413 260 1122',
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
            ].map((item) => (
              <div key={item.title} className="frosted-panel flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-950">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-700">{item.value}</p>
                </div>
              </div>
            ))}

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hello AzureLagoon! I have a question regarding boating packages.'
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
      </div>
    </div>
  );
}
