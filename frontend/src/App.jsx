import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import BoatPreloader from './components/BoatPreloader';
import ScrollToTop from './components/ScrollToTop';
import { ProtectedAdminRoute } from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import PackagesPage from './pages/PackagesPage';
import PackageDetailsPage from './pages/PackageDetailsPage';
import BoatDetailsPage from './pages/BoatDetailsPage';
import BookingPage from './pages/BookingPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import GalleryPage from './pages/GalleryPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import BlogPage from './pages/BlogPage';
import BlogDetailsPage from './pages/BlogDetailsPage';
import FaqPage from './pages/FaqPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';

import AdminLoginPage from './admin/AdminLoginPage';
import AdminLayout from './admin/AdminLayout';
import AdminDashboardPage from './admin/AdminDashboardPage';
import { AdminBookingsPage, AdminPaymentsPage } from './admin/AdminBookingsPage';
import AdminDestinationsPage from './admin/AdminDestinationsPage';
import AdminPackagesPage from './admin/AdminPackagesPage';
import AdminBoatsPage from './admin/AdminBoatsPage';
import AdminSchedulesPage from './admin/AdminSchedulesPage';
import { AdminCouponsPage, AdminReviewsPage } from './admin/AdminMarketingPage';
import {
  AdminBlogsPage,
  AdminFaqsPage,
  AdminGalleryPage,
  AdminMessagesPage,
  AdminUsersPage,
} from './admin/AdminContentPage';

export default function App() {
  return (
    <AuthProvider>
      <BoatPreloader />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Website Routes (17 Required Pages) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/packages/:idOrSlug" element={<PackageDetailsPage />} />
            <Route path="/boats/:idOrSlug" element={<BoatDetailsPage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/booking/confirmation/:bookingCode" element={<BookingConfirmationPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:idOrSlug" element={<BlogDetailsPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="/register" element={<Navigate to="/" replace />} />
            <Route path="/my-bookings" element={<Navigate to="/booking" replace />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />
          </Route>

          {/* Secure Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminLayout />
              </ProtectedAdminRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="destinations" element={<AdminDestinationsPage />} />
            <Route path="packages" element={<AdminPackagesPage />} />
            <Route path="boats" element={<AdminBoatsPage />} />
            <Route path="schedules" element={<AdminSchedulesPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="gallery" element={<AdminGalleryPage />} />
            <Route path="blogs" element={<AdminBlogsPage />} />
            <Route path="faqs" element={<AdminFaqsPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
