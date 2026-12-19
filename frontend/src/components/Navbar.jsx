import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Compass, Menu, X, ShieldCheck } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Destinations', to: '/destinations' },
  { label: 'Packages', to: '/packages' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Blog', to: '/blog' },
  { label: 'About', to: '/about' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isHomeHero = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const solidNav = scrolled || !isHomeHero || mobileOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solidNav
          ? 'bg-navy-900/90 backdrop-blur-md shadow-lg border-b border-white/15'
          : 'bg-gradient-to-b from-navy-950/75 via-navy-950/35 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-md transition-transform group-hover:scale-105 sm:h-16 sm:w-16">
            <img
              src="/images/jack-sparrow-logo.jpg"
              alt="Jack Sparrow Boating Adventure Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-wide text-white sm:text-2xl">
              Jack Sparrow
            </span>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#FFA500]">
              Boating Adventure
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-[#50B0E0]' : 'text-white/85 hover:text-[#7CC8F0]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/booking" className="btn-primary !py-2.5 !px-5">
            <Compass className="h-4 w-4" />
            Book Your Boat
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-xl border border-white/15 p-2 text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy-900 px-4 pb-6 pt-3 lg:hidden">
          <div className="grid gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-[#2080C0]/25 text-[#50B0E0]' : 'text-white/85 hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
            <Link to="/booking" className="btn-primary w-full justify-center">
              <Compass className="h-4 w-4" />
              Book Your Boat
            </Link>
            <Link
              to="/admin/login"
              className="mt-1 flex items-center justify-center gap-1.5 text-xs text-white/50 hover:text-[#50B0E0]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
