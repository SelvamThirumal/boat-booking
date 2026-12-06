import { Link } from 'react-router-dom';
import { Anchor, Mail, MapPin, Phone, Clock, ShieldCheck, MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../services/api';

export default function Footer() {
  return (
    <footer className="bg-navy-950/[0.92] backdrop-blur-md text-slate-200 border-t border-white/15">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-white">
                <Anchor className="h-5 w-5" />
              </div>
              <div>
                <span className="font-display text-2xl font-bold text-white">AzureLagoon</span>
                <p className="text-[10px] uppercase tracking-[0.2em] text-teal-400">
                  Backwater Voyages
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Curated coastal backwater expeditions, mangrove eco-cruises, speed boat thrills, and
              Paradise Beach transfers from Puducherry&apos;s Chunnambar Jetty.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hello AzureLagoon Boating! I would like assistance with booking a boat tour.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600/20 border border-emerald-500/30 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/30 transition"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Concierge
            </a>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/destinations" className="hover:text-teal-400 transition">Popular Destinations</Link></li>
              <li><Link to="/packages" className="hover:text-teal-400 transition">Boating Packages</Link></li>
              <li><Link to="/booking" className="hover:text-teal-400 transition">Book Your Boat</Link></li>
              <li><Link to="/gallery" className="hover:text-teal-400 transition">Photo Gallery</Link></li>
              <li><Link to="/blog" className="hover:text-teal-400 transition">Travel Journal</Link></li>
              <li><Link to="/faq" className="hover:text-teal-400 transition">FAQs & Safety</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Guest Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/booking" className="hover:text-teal-400 transition">Book & Reserve Online</Link></li>
              <li><Link to="/about" className="hover:text-teal-400 transition">About Our Fleet</Link></li>
              <li><Link to="/contact" className="hover:text-teal-400 transition">Contact & Jetty Map</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-teal-400 transition">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-teal-400 transition">Terms & Conditions</Link></li>
              <li>
                <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-teal-400 transition">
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
                <MapPin className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                <span>Chunnambar Backwater Jetty, Cuddalore Main Rd, Ariyankuppam, Puducherry 605007</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-teal-400 shrink-0" />
                <a href="tel:+919876543210" className="hover:text-white">+91 98765 43210</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-teal-400 shrink-0" />
                <a href="mailto:hello@azurelagoon.in" className="hover:text-white">hello@azurelagoon.in</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-teal-400 shrink-0" />
                <span>Daily Departures: 07:30 AM – 06:15 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} AzureLagoon Boating & Coastal Tourism Pvt. Ltd. All rights reserved.</p>
          <p>ISO-Certified Marine Safety • Licensed Backwater Operator</p>
        </div>
      </div>
    </footer>
  );
}
