import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Anchor,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Instagram,
  LifeBuoy,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  TicketPercent,
  Users,
} from 'lucide-react';
import api, { GOOGLE_MAPS_EMBED_URL, GOOGLE_MAPS_URL, INSTAGRAM_URL, formatCurrency, resolveAssetUrl } from '../services/api';
import HeroSection from '../components/HeroSection';
import SectionHeading from '../components/SectionHeading';
import LoadingSpinner from '../components/LoadingSpinner';
import { ParallaxWaveAccent } from '../components/HorizontalParallax';
import { AlternatingReveal } from '../components/AlternatingScroll';

const BOAT_CATEGORIES = [
  'Speed Boat',
  'Motor Boat',
  'Family Boat',
  'Premium Boat',
  'Group Boat',
];

export default function HomePage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [loading, setLoading] = useState(true);
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [boats, setBoats] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [instaGallery, setInstaGallery] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [faqs, setFaqs] = useState([]);

  const [activeBoatCat, setActiveBoatCat] = useState('All');
  const [openFaq, setOpenFaq] = useState(0);
  const [copiedCode, setCopiedCode] = useState('');
  const [quickBooking, setQuickBooking] = useState({
    destination_id: '',
    booking_date: new Date().toISOString().slice(0, 10),
    passenger_count: 2,
  });

  const [contactForm, setContactForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    subject: 'Backwater Cruise Inquiry',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });
  const [submittingContact, setSubmittingContact] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('snap-y', 'snap-proximity');
    return () => {
      html.classList.remove('snap-y', 'snap-proximity');
    };
  }, []);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [destRes, pkgRes, boatRes, cpnRes, revRes, galRes, instaRes, blogRes, faqRes] =
          await Promise.all([
            api.get('/destinations?popular=true'),
            api.get('/packages?featured=true'),
            api.get('/boats'),
            api.get('/coupons'),
            api.get('/reviews?featured=true'),
            api.get('/gallery'),
            api.get('/gallery?instagram=true'),
            api.get('/blogs'),
            api.get('/faqs'),
          ]);

        setDestinations((destRes.data.destinations || []).slice(0, 3));
        setPackages((pkgRes.data.packages || []).slice(0, 3));
        setBoats(boatRes.data.boats || []);
        setCoupons((cpnRes.data.coupons || []).slice(0, 3));
        setReviews((revRes.data.reviews || []).slice(0, 3));
        setGallery((galRes.data.items || []).slice(0, 3));
        setInstaGallery((instaRes.data.items || []).slice(0, 3));
        setBlogs((blogRes.data.blogs || []).slice(0, 3));
        setFaqs((faqRes.data.faqs || []).slice(0, 3));
      } catch (err) {
        console.error('Failed to load homepage content:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  const filteredBoats =
    activeBoatCat === 'All'
      ? boats
      : boats.filter((b) => b.category === activeBoatCat);

  // Alternate section reveal modes strictly:
  // 1st (Destinations): horizontal (left -> right swipe), 2nd (Packages): vertical (normal scroll), repeating cleanly
  const evenMode = coupons.length > 0 ? 'vertical' : 'horizontal';
  const oddMode = coupons.length > 0 ? 'horizontal' : 'vertical';

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickBooking.destination_id) params.set('destination_id', quickBooking.destination_id);
    if (quickBooking.booking_date) params.set('date', quickBooking.booking_date);
    if (quickBooking.passenger_count) params.set('guests', String(quickBooking.passenger_count));
    navigate(`/booking?${params.toString()}`);
  };

  const handleQuickContact = async (e) => {
    e.preventDefault();
    setSubmittingContact(true);
    setContactStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/contact', contactForm);
      setContactStatus({ type: 'success', text: data.message });
      setContactForm({
        full_name: '',
        email: '',
        phone: '',
        subject: 'Backwater Cruise Inquiry',
        message: '',
      });
    } catch (err) {
      setContactStatus({
        type: 'error',
        text: err.response?.data?.message || 'Unable to send message right now.',
      });
    } finally {
      setSubmittingContact(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* 2-4. Full-Screen Boating Hero Banner */}
      <HeroSection
        destinations={destinations}
        quickBooking={quickBooking}
        setQuickBooking={setQuickBooking}
        onQuickSearch={handleQuickSearch}
      />

      {loading ? (
        <div className="bg-[#0C3659]/15 py-10">
          <LoadingSpinner label="Loading live destinations, packages & fleet..." />
        </div>
      ) : (
        <>
          {/* 5. Popular Destinations — Section #1 (Odd): Right-to-Left */}
          <section className="relative py-24 sm:py-28 pb-28 overflow-x-clip">
            <ParallaxWaveAccent direction="left" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: 96 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative font-sans"
              >
                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                  <div className="max-w-2xl rounded-2xl border border-slate-200/80 bg-white/[0.92] px-6 py-5 text-left shadow-lg">
                    <span className="inline-block rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-800">
                      Explore Routes
                    </span>
                    <h2 className="mt-2.5 font-sans text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]">
                      Popular Backwater Destinations
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                      Hand-charted coastal sanctuaries accessible directly from our Chunnambar boarding jetty.
                    </p>
                  </div>
                  <Link
                    to="/destinations"
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200/90 bg-white/[0.92] px-6 text-sm font-semibold text-slate-950 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:border-teal-600 hover:bg-teal-50 hover:text-teal-800"
                  >
                    View All Destinations
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>

                <div className="relative mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {destinations.slice(0, 3).map((dest, idx) => (
                    <motion.div
                      key={dest.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 72 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.62,
                        delay: prefersReducedMotion ? 0 : idx * 0.12,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white/[0.94] shadow-xl transition-colors duration-300 hover:border-teal-500/60"
                    >
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={resolveAssetUrl(dest.image_url)}
                          alt={dest.name}
                          className="h-full w-full scale-[1.01] object-cover transition duration-700 group-hover:scale-[1.07]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0C3659]/90 via-transparent to-transparent" />
                        <div className="absolute bottom-3.5 left-4 right-4 flex items-center gap-1.5 text-xs font-medium text-sky-200 drop-shadow">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#50B0E0]" />
                          <span className="line-clamp-1">{dest.location_details}</span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-sans text-xl font-bold text-slate-950 sm:text-2xl">
                          {dest.name}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-700">
                          {dest.tagline || dest.description}
                        </p>
                        <div className="mt-auto flex items-center gap-4 pt-6">
                          <Link
                            to={`/booking?destination_id=${dest.id}`}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-teal-600 px-5 text-xs font-semibold text-white shadow-md transition duration-200 hover:bg-teal-500"
                          >
                            Book Route
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            to="/destinations"
                            className="text-xs font-semibold text-slate-950 underline underline-offset-4 transition hover:text-teal-700"
                          >
                            Explore Details
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="relative mt-10 flex justify-center pt-2">
                  <Link
                    to="/destinations"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200/90 bg-white/[0.92] px-7 text-sm font-semibold text-slate-950 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:border-teal-600 hover:bg-teal-50 hover:text-teal-800"
                  >
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 6. Featured Boating Packages — Section #2: Normal Vertical Scroll */}
          <section className="relative py-20 overflow-x-clip snap-start scroll-mt-20">
            <ParallaxWaveAccent direction="right" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode="vertical">
                <SectionHeading
                  eyebrow="Signature Voyages"
                  title="Featured Boating Packages"
                  subtitle="Transparent per-guest pricing, real-time slot capacity, and curated itineraries led by licensed skippers."
                />
              </AlternatingReveal>

              <AlternatingReveal mode="vertical" delay={0.08} className="mt-12">
                <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                  {packages.slice(0, 3).map((pkg) => (
                    <div
                      key={pkg.id}
                      className="frosted-card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1"
                    >
                      <div className="relative h-60 overflow-hidden">
                        <img
                          src={resolveAssetUrl(pkg.image_url)}
                          alt={pkg.name}
                          className="h-full w-full scale-[1.01] object-cover transition duration-500 group-hover:scale-[1.06]"
                        />
                        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-950 shadow backdrop-blur-md">
                          <Clock className="mr-1 inline h-3.5 w-3.5 text-teal-700" />
                          {pkg.duration_minutes} mins
                        </span>
                        <span className="absolute right-4 bottom-4 rounded-full bg-white/95 px-3.5 py-1.5 text-sm font-bold text-slate-950 shadow backdrop-blur-md">
                          {formatCurrency(pkg.base_price)}
                          <span className="text-[11px] font-normal text-slate-600"> / guest</span>
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                          {pkg.destinations?.map((d) => (
                            <span
                              key={d.id}
                              className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800"
                            >
                              {d.name}
                            </span>
                          ))}
                        </div>
                        <h3 className="font-display text-2xl font-bold text-slate-950">{pkg.name}</h3>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-700">{pkg.short_description}</p>

                        <div className="mt-4 space-y-1.5 text-xs text-slate-700">
                          {(pkg.included_facilities || []).slice(0, 3).map((fac) => (
                            <div key={fac} className="flex items-center gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                              <span>{fac}</span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-auto pt-6 flex items-center gap-3">
                          <Link to={`/booking?package_id=${pkg.id}`} className="btn-primary flex-1 !py-2.5">
                            Book Now
                          </Link>
                          <Link to={`/packages/${pkg.slug}`} className="btn-outline !py-2.5 !px-4">
                            Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Link to="/packages" className="btn-outline shadow-lg">
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 7. Special Offers and Coupons — Section #3: Swipe Left -> Right */}
          {coupons.length > 0 && (
            <section className="relative py-16 overflow-x-clip">
              <ParallaxWaveAccent direction="left" variant="dark" />
              <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <AlternatingReveal mode="horizontal">
                  <SectionHeading
                    eyebrow="Seasonal Offers"
                    title="Exclusive Voyage Coupons"
                    subtitle="Apply these active promo codes during Step 3 of checkout for instant savings."
                  />
                </AlternatingReveal>
                <AlternatingReveal mode="horizontal" delay={0.1} className="mt-10">
                  <div className="grid gap-5 md:grid-cols-3">
                    {coupons.slice(0, 3).map((cpn) => (
                      <div
                        key={cpn.id}
                        className="frosted-panel flex flex-col justify-between p-6"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                              <TicketPercent className="h-3.5 w-3.5 text-teal-700" />
                              {cpn.discount_type === 'percentage'
                                ? `${cpn.discount_value}% OFF`
                                : `${formatCurrency(cpn.discount_value)} OFF`}
                            </span>
                            <span className="text-[11px] font-medium text-slate-600">
                              Min {formatCurrency(cpn.min_order_amount)}
                            </span>
                          </div>
                          <h3 className="mt-3 font-display text-2xl font-bold text-slate-950">{cpn.title}</h3>
                          <p className="mt-1.5 text-sm text-slate-700">{cpn.description}</p>
                        </div>
                        <div className="mt-5 flex items-center justify-between rounded-xl border border-dashed border-teal-500/50 bg-teal-50/70 px-4 py-2.5">
                          <span className="font-mono text-sm font-bold tracking-wider text-teal-800">
                            {cpn.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCoupon(cpn.code)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-950 hover:text-teal-700"
                          >
                            <Copy className="h-3.5 w-3.5 text-teal-700" />
                            {copiedCode === cpn.code ? 'Copied!' : 'Copy Code'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex justify-center">
                    <Link to="/booking" className="btn-outline shadow-lg">
                      Show More
                      <ArrowRight className="h-4 w-4 text-teal-700" />
                    </Link>
                  </div>
                </AlternatingReveal>
              </div>
            </section>
          )}

          {/* 8. How Booking Works — Alternating Section */}
          <section className={`relative py-20 overflow-x-clip ${evenMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <ParallaxWaveAccent direction="right" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode={evenMode}>
                <SectionHeading
                  eyebrow="Seamless 3-Step Flow"
                  title="How Your Boat Booking Works"
                  subtitle="Reserve your preferred vessel and departure slot in under two minutes with zero jetty queues."
                />
              </AlternatingReveal>
              <AlternatingReveal mode={evenMode} delay={0.08} className="mt-12">
                <div className="grid gap-8 md:grid-cols-3">
                  {[
                    {
                      step: '01',
                      icon: Calendar,
                      title: 'Schedule & Live Slots',
                      desc: 'Pick your destination, package, and voyage date. View live MySQL seat and slot availability instantly.',
                    },
                    {
                      step: '02',
                      icon: Anchor,
                      title: 'Select Boat & Guests',
                      desc: 'Choose from Speed, Motor, Family, Premium, or Group boats with transparent live fare calculation.',
                    },
                    {
                      step: '03',
                      icon: ShieldCheck,
                      title: 'Pay & Board Instantly',
                      desc: 'Pay 30% advance or 100% full fare securely via Razorpay and download your instant PDF boarding pass.',
                    },
                  ].map((item) => (
                    <div key={item.step} className="frosted-card relative p-8">
                      <span className="font-display text-5xl font-bold text-teal-600/20">{item.step}</span>
                      <div className="mt-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
                        <item.icon className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 font-display text-2xl font-bold text-slate-950">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Link to="/booking" className="btn-outline shadow-lg">
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 9. Why Choose Our Boating Service — Alternating Section */}
          <section className={`relative py-20 overflow-x-clip ${oddMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <ParallaxWaveAccent direction="left" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-2 lg:items-center">
              <AlternatingReveal mode={oddMode}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-64 overflow-hidden rounded-3xl border border-white/60 shadow-lg">
                    <img
                      src={resolveAssetUrl('/uploads/seed/safety-life-jacket.jpg')}
                      alt="Marine safety equipment"
                      className="h-full w-full scale-[1.01] object-cover"
                    />
                  </div>
                  <div className="mt-8 h-64 overflow-hidden rounded-3xl border border-white/60 shadow-lg">
                    <img
                      src={resolveAssetUrl('/uploads/seed/boat-captain.jpg')}
                      alt="Certified Boat Captain"
                      className="h-full w-full scale-[1.01] object-cover"
                    />
                  </div>
                </div>
              </AlternatingReveal>

              <AlternatingReveal mode={oddMode} delay={0.1}>
                <div>
                  <SectionHeading
                    align="left"
                    eyebrow="The Jack Sparrow Standard"
                    title="Why Choose Our Boating Service"
                    subtitle="Hospitality-grade vessels paired with rigorous coastal safety and local ecological stewardship."
                  />
                  <div className="mt-8 grid gap-4 sm:grid-cols-3">
                    {[
                      {
                        icon: LifeBuoy,
                        title: 'ISO Safety Gear',
                        desc: 'Adult & child life vests and marine first-aid kits checked before every launch.',
                      },
                      {
                        icon: ShieldCheck,
                        title: 'Zero Overbooking',
                        desc: 'Real-time transactional capacity enforcement guarantees your reserved boat.',
                      },
                      {
                        icon: Users,
                        title: 'Licensed Skippers',
                        desc: 'Experienced local captains fluent in Tamil, English, French, and Hindi.',
                      },
                    ].map((feat) => (
                      <div key={feat.title} className="frosted-panel p-4">
                        <feat.icon className="h-6 w-6 text-teal-700" />
                        <h4 className="mt-3 font-bold text-slate-950">{feat.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">{feat.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-7 flex justify-start">
                    <Link to="/about" className="btn-outline shadow-lg">
                      Show More
                      <ArrowRight className="h-4 w-4 text-teal-700" />
                    </Link>
                  </div>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 10. Boat Categories — Alternating Section */}
          <section className={`relative py-20 overflow-x-clip ${evenMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <ParallaxWaveAccent direction="right" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode={evenMode}>
                <SectionHeading
                  eyebrow="Our Fleet"
                  title="Explore Boat Categories"
                  subtitle="From exhilarating fiberglass speed boats to 28-seater group excursion vessels."
                />
              </AlternatingReveal>

              <div className="mt-8 flex flex-wrap justify-center gap-2">
                {['All', ...BOAT_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveBoatCat(cat)}
                    className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                      activeBoatCat === cat
                        ? 'bg-navy-900 text-white shadow-md'
                        : 'border border-slate-200/90 bg-white/[0.92] text-slate-950 backdrop-blur-md hover:border-teal-600 hover:text-teal-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <AlternatingReveal mode={evenMode} delay={0.08} className="mt-10">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredBoats.slice(0, 3).map((boat) => (
                    <div
                      key={boat.id}
                      className="frosted-card flex flex-col overflow-hidden transition hover:-translate-y-1"
                    >
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={resolveAssetUrl(boat.image_url)}
                          alt={boat.name}
                          className="h-full w-full scale-[1.01] object-cover"
                        />
                        <span className="absolute left-4 top-4 rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white shadow">
                          {boat.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-2xl font-bold text-slate-950">{boat.name}</h3>
                          <span className="rounded-lg border border-slate-200 bg-sand-100 px-2.5 py-1 text-xs font-bold text-slate-950 shrink-0">
                            Up to {boat.capacity} guests
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-700">{boat.description}</p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(boat.features || []).slice(0, 3).map((f) => (
                            <span key={f} className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-800">
                              {f}
                            </span>
                          ))}
                        </div>
                        <div className="mt-auto pt-5 flex items-center justify-between border-t border-slate-200">
                          <div>
                            <span className="text-lg font-bold text-slate-950">{formatCurrency(boat.base_price)}</span>
                            <span className="text-xs text-slate-600">
                              {boat.price_type === 'per_boat' ? ' / charter' : ' / person'}
                            </span>
                          </div>
                          <Link to={`/boats/${boat.slug}`} className="btn-outline !py-2 !px-4 text-xs">
                            Inspect Boat
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Link
                    to={`/boats/${(filteredBoats[0] || boats[0])?.slug || 'trident-240-speedster'}`}
                    className="btn-outline shadow-lg"
                  >
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 11. Customer Testimonials — Alternating Section */}
          <section className={`relative py-20 overflow-x-clip ${oddMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <ParallaxWaveAccent direction="left" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode={oddMode}>
                <SectionHeading
                  eyebrow="Guest Stories"
                  title="Loved by Coastal Travellers"
                  subtitle="Verified reviews from families, solo explorers, and groups who sailed with Jack Sparrow Boating Adventure."
                />
              </AlternatingReveal>
              <AlternatingReveal mode={oddMode} delay={0.1} className="mt-12">
                <div className="grid gap-6 md:grid-cols-3">
                  {reviews.slice(0, 3).map((rev) => (
                    <div key={rev.id} className="frosted-panel p-6">
                      <div className="flex gap-1 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <h4 className="mt-3 font-bold text-slate-950">{rev.title || 'Wonderful Cruise'}</h4>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700">&ldquo;{rev.comment}&rdquo;</p>
                      <div className="mt-5 border-t border-slate-200 pt-3">
                        <p className="text-sm font-semibold text-teal-800">{rev.customer_name}</p>
                        <p className="text-xs text-slate-600">{rev.customer_location || 'Verified Guest'}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Link to="/packages" className="btn-outline shadow-lg">
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 12. Image Gallery — Alternating Section */}
          <section className={`relative py-20 overflow-x-clip ${evenMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <ParallaxWaveAccent direction="right" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode={evenMode}>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <SectionHeading
                    align="left"
                    eyebrow="Visual Moments"
                    title="Backwater & Fleet Gallery"
                    subtitle="Snapshots from our mangrove tunnels, golden sunsets, and Paradise Beach anchorages."
                  />
                  <Link to="/gallery" className="btn-outline shrink-0">
                    Open Full Gallery
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
              <AlternatingReveal mode={evenMode} delay={0.08} className="mt-10">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.slice(0, 3).map((item) => (
                    <Link
                      key={item.id}
                      to="/gallery"
                      className="frosted-panel group relative h-64 overflow-hidden"
                    >
                      <img
                        src={resolveAssetUrl(item.image_url)}
                        alt={item.title}
                        className="h-full w-full scale-[1.01] object-cover transition duration-500 group-hover:scale-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-transparent opacity-85 group-hover:opacity-100 transition" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-teal-300">
                          {item.category}
                        </span>
                        <p className="font-display text-xl font-bold text-white">{item.title}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Link to="/gallery" className="btn-outline shadow-lg">
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 13. Instagram-Style Gallery — Alternating Section */}
          <section className={`py-16 overflow-x-clip ${oddMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode={oddMode}>
                <div className="frosted-panel flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow">
                      <Instagram className="h-5 w-5" />
                    </div>
                    <div>
                      <a
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="font-display text-xl font-bold text-slate-950 hover:text-teal-700 transition sm:text-2xl"
                      >
                        @jack_sparrow_adventure_boating
                      </a>
                      <p className="text-xs text-slate-700">Follow & tag your adventures with @JACK_SPARROW_ADVENTURE_BOATING</p>
                    </div>
                  </div>
                  <Link to="/gallery" className="text-sm font-semibold text-teal-700 hover:underline">
                    View Community Feed →
                  </Link>
                </div>
              </AlternatingReveal>

              <AlternatingReveal mode={oddMode} delay={0.1} className="mt-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {instaGallery.slice(0, 3).map((post) => (
                    <Link
                      key={post.id}
                      to="/gallery"
                      className="group relative aspect-square overflow-hidden rounded-2xl border border-white/70 bg-white shadow-lg"
                    >
                      <img
                        src={resolveAssetUrl(post.image_url)}
                        alt={post.title}
                        className="h-full w-full scale-[1.01] object-cover transition duration-500 group-hover:scale-110 group-hover:opacity-90"
                      />
                    </Link>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Link to="/gallery" className="btn-outline shadow-lg">
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 14. Latest Travel Blogs — Alternating Section */}
          <section className={`relative py-20 overflow-x-clip ${evenMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <ParallaxWaveAccent direction="left" variant="dark" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode={evenMode}>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <SectionHeading
                    align="left"
                    eyebrow="Coastal Journal"
                    title="Latest Travel Stories & Guides"
                    subtitle="Local insights on mangrove tides, ancient Arikamedu history, and marine safety."
                  />
                  <Link to="/blog" className="btn-outline shrink-0">
                    Read All Articles
                  </Link>
                </div>
              </AlternatingReveal>

              <AlternatingReveal mode={evenMode} delay={0.08} className="mt-10">
                <div className="grid gap-7 md:grid-cols-3">
                  {blogs.slice(0, 3).map((post) => (
                    <article
                      key={post.id}
                      className="frosted-card group flex flex-col overflow-hidden transition hover:-translate-y-1"
                    >
                      <div className="h-52 overflow-hidden">
                        <img
                          src={resolveAssetUrl(post.cover_image_url)}
                          alt={post.title}
                          className="h-full w-full scale-[1.01] object-cover transition duration-500 group-hover:scale-[1.06]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="font-semibold text-teal-700">{post.category}</span>
                          <span>{post.read_time_minutes} min read</span>
                        </div>
                        <h3 className="mt-2 font-display text-2xl font-bold text-slate-950 group-hover:text-teal-700 transition">
                          {post.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-700">{post.excerpt}</p>
                        <Link
                          to={`/blog/${post.slug}`}
                          className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-950 hover:text-teal-700"
                        >
                          Read Article
                          <ArrowRight className="h-4 w-4 text-teal-700" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Link to="/blog" className="btn-outline shadow-lg">
                    Show More
                    <ArrowRight className="h-4 w-4 text-teal-700" />
                  </Link>
                </div>
              </AlternatingReveal>
            </div>
          </section>

          {/* 15. Frequently Asked Questions — Alternating Section */}
          <section className={`py-20 overflow-x-clip ${oddMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
              <AlternatingReveal mode={oddMode}>
                <SectionHeading
                  eyebrow="Good To Know"
                  title="Frequently Asked Questions"
                  subtitle="Everything you need to know about check-in timings, life jackets, advance payments, and weather policies."
                />
              </AlternatingReveal>

              <AlternatingReveal mode={oddMode} delay={0.1} className="mt-10 space-y-3">
                {faqs.slice(0, 3).map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.id} className="frosted-panel overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between px-6 py-4 text-left font-semibold text-slate-950"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-5 w-5 text-teal-700 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-200 px-6 py-4 text-sm leading-relaxed text-slate-700">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </AlternatingReveal>
              <div className="mt-8 flex justify-center">
                <Link to="/faq" className="btn-outline shadow-lg">
                  Show More
                  <ArrowRight className="h-4 w-4 text-teal-700" />
                </Link>
              </div>
            </div>
          </section>

          {/* 16. Contact and Location Section — Alternating Section */}
          <section className={`py-20 overflow-x-clip ${evenMode === 'vertical' ? 'snap-start scroll-mt-20' : ''}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-2">
              <AlternatingReveal mode={evenMode}>
                <div>
                  <SectionHeading
                    align="left"
                    eyebrow="Visit The Jetty"
                    title="Plan a Private Charter or Group Tour"
                    subtitle="Reach out to our Chunnambar Jetty concierge for corporate offsites, sunrise photography charters, or custom requests."
                  />
                  <div className="mt-8 space-y-4">
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="frosted-panel flex items-start gap-4 p-4 transition hover:border-teal-500/60"
                    >
                      <MapPin className="h-6 w-6 text-teal-700 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-slate-950">Jack Sparrow Main Boarding Jetty</h4>
                        <p className="text-sm text-slate-700">
                          Chunnambar Backwater Creek, Cuddalore Main Rd, Ariyankuppam, Puducherry 605007
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                          Open in Google Maps <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </a>
                    <div className="frosted-panel flex items-start gap-4 p-4">
                      <Phone className="h-6 w-6 text-teal-700 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-slate-950">Direct Booking Desk</h4>
                        <p className="text-sm text-slate-700">
                          Call: +91 91762 78176 • WhatsApp: +91 94422 58176 / +91 96263 87980
                        </p>
                      </div>
                    </div>
                    <div className="frosted-panel overflow-hidden p-3">
                      <div className="h-52 w-full overflow-hidden rounded-xl border border-slate-200">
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
                  <div className="mt-6 flex justify-start">
                    <Link to="/contact" className="btn-outline shadow-lg">
                      Show More
                      <ArrowRight className="h-4 w-4 text-teal-700" />
                    </Link>
                  </div>
                </div>
              </AlternatingReveal>

              <AlternatingReveal mode={evenMode} delay={0.1}>
                <form onSubmit={handleQuickContact} className="frosted-card p-6 sm:p-8 space-y-4">
                  <h3 className="font-display text-2xl font-bold text-slate-950">Send Us a Message</h3>
                  {contactStatus.text && (
                    <div
                      className={`rounded-xl p-3 text-sm font-medium ${
                        contactStatus.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {contactStatus.text}
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Full Name"
                      value={contactForm.full_name}
                      onChange={(e) => setContactForm({ ...contactForm, full_name: e.target.value })}
                      className="input-field"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      placeholder="Phone Number"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="input-field"
                    />
                    <input
                      required
                      placeholder="Subject"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell us your preferred date, passenger count, or custom charter details..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="input-field"
                  />
                  <button type="submit" disabled={submittingContact} className="btn-primary w-full">
                    {submittingContact ? 'Sending...' : 'Send Inquiry'}
                  </button>
                </form>
              </AlternatingReveal>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
