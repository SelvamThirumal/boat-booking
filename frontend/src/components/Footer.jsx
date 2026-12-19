import { Link } from 'react-router-dom';
import { ExternalLink, Instagram, Mail, MapPin, Phone, Clock, ShieldCheck } from 'lucide-react';
import { WHATSAPP_NUMBER, INSTAGRAM_URL, GOOGLE_MAPS_URL, GOOGLE_MAPS_EMBED_URL } from '../services/api';
import { FaWhatsapp } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-navy-950/[0.92] backdrop-blur-md text-slate-200 border-t border-white/15">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-md sm:h-20 sm:w-20">
                <img
                  src="/images/jack-sparrow-logo.jpg"
                  alt="Jack Sparrow Boating Adventure Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <span className="font-display text-2xl font-bold text-white">Jack Sparrow</span>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#FFA500]">
                  Boating Adventure
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Curated coastal backwater expeditions, mangrove eco-cruises, speed boat thrills, and
              Paradise Beach transfers from Puducherry&apos;s Chunnambar Jetty.
            </p>
           
            <div className="flex flex-wrap gap-2">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Hello Jack Sparrow Boating Adventure! I would like assistance with booking a boat tour.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600/20 border border-emerald-500/30 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/30 transition"
              >
                <FaWhatsapp className="h-5 w-5 text-[#25D366]" />
                WhatsApp Concierge
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
              >
                <Instagram className="h-4 w-4 text-[#50B0E0]" />
                @jack_sparrow_adventure_boating
              </a>
            </div>

          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/destinations" className="hover:text-[#50B0E0] transition">Popular Destinations</Link></li>
              <li><Link to="/packages" className="hover:text-[#50B0E0] transition">Boating Packages</Link></li>
              <li><Link to="/booking" className="hover:text-[#50B0E0] transition">Book Your Boat</Link></li>
              <li><Link to="/gallery" className="hover:text-[#50B0E0] transition">Photo Gallery</Link></li>
              <li><Link to="/blog" className="hover:text-[#50B0E0] transition">Travel Journal</Link></li>
              <li><Link to="/faq" className="hover:text-[#50B0E0] transition">FAQs & Safety</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Guest Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/booking" className="hover:text-[#50B0E0] transition">Book & Reserve Online</Link></li>
              <li><Link to="/about" className="hover:text-[#50B0E0] transition">About Our Fleet</Link></li>
              <li><Link to="/contact" className="hover:text-[#50B0E0] transition">Contact & Jetty Map</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#50B0E0] transition">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-[#50B0E0] transition">Terms & Conditions</Link></li>
              <li>
                <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#50B0E0] transition">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Jetty & Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#50B0E0] shrink-0 mt-0.5" />
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition"
                >
                  Chunnambar Backwater Jetty, Cuddalore Main Rd, Ariyankuppam, Puducherry 605007
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#50B0E0] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <a href="tel:+919176278176" className="block hover:text-white">+91 91762 78176 (Call)</a>
                  <a href="https://wa.me/919442258176" target="_blank" rel="noreferrer" className="block hover:text-white">+91 94422 58176 (WhatsApp)</a>
                  <a href="https://wa.me/919626387980" target="_blank" rel="noreferrer" className="block hover:text-white">+91 96263 87980 (WhatsApp)</a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#50B0E0] shrink-0" />
                <a href="mailto:hello@azurelagoon.in" className="hover:text-white">hello@azurelagoon.in</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#50B0E0] shrink-0" />
                <span>Daily Departures: 07:30 AM – 06:15 PM</span>
              </li>
            </ul>
            <div className="mt-4 overflow-hidden rounded-xl border border-white/15 bg-white/5 p-1.5">
              <iframe
                title="Jack Sparrow Boating Adventure Footer Map"
                src={GOOGLE_MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-36 w-full rounded-lg border-0"
                allowFullScreen
              />
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 px-1 text-[11px] font-semibold text-[#50B0E0] hover:underline"
              >
                Open in Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Jack Sparrow Boating Adventure. All rights reserved.</p>
          <p>ISO-Certified Marine Safety • Licensed Backwater Operator</p>
        </div>
      </div>
    </footer>
  );
}
