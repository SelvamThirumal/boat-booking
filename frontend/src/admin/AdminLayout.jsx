import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  Clock,
  Compass,
  CreditCard,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Ship,
  Star,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Bookings', to: '/admin/bookings', icon: CalendarCheck },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Destinations', to: '/admin/destinations', icon: MapPin },
  { label: 'Packages', to: '/admin/packages', icon: Package },
  { label: 'Boats Fleet', to: '/admin/boats', icon: Ship },
  { label: 'Time Slots', to: '/admin/schedules', icon: Clock },
  { label: 'Coupons', to: '/admin/coupons', icon: TicketPercent },
  { label: 'Reviews', to: '/admin/reviews', icon: Star },
  { label: 'Gallery', to: '/admin/gallery', icon: ImageIcon },
  { label: 'Blogs', to: '/admin/blogs', icon: BookOpen },
  { label: 'FAQs', to: '/admin/faqs', icon: HelpCircle },
  { label: 'Messages', to: '/admin/messages', icon: MessageSquare },
  { label: 'Customers', to: '/admin/users', icon: Users },
];

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-navy-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
            <Link to="/admin" className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm">
                <img
                  src="/images/jack-sparrow-logo.jpg"
                  alt="Jack Sparrow Boating Adventure Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold leading-none">Jack Sparrow</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-widest text-[#50B0E0]">Boating Adventure</p>
              </div>
            </Link>
            <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-teal-600 text-white shadow'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-white/10 p-4 space-y-2">
            <Link
              to="/"
              target="_blank"
              className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/10"
            >
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-[#50B0E0]" /> View Live Site
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                navigate('/admin/login');
              }}
              className="flex w-full items-center gap-2 rounded-xl bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
            >
              <LogOut className="h-4 w-4" /> Sign Out ({admin?.full_name?.split(' ')[0]})
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-navy-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-sm font-bold text-navy-900 sm:text-base">Harbour Operations Console</h2>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-teal-50 px-3 py-1 font-bold text-teal-800 uppercase">
              {admin?.role?.replace('_', ' ')}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
