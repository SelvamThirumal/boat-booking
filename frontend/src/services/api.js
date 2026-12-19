import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const ASSET_BASE_URL = import.meta.env.VITE_ASSET_URL || '';
export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919442258176';
export const SECONDARY_WHATSAPP_NUMBER = '919626387980';
export const PRIMARY_CALL_PHONE = '+91 91762 78176';
export const FACEBOOK_URL = import.meta.env.VITE_FACEBOOK_URL || 'https://www.facebook.com/';
export const INSTAGRAM_URL =
  import.meta.env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/jack_sparrow_adventure_boating/';
export const GOOGLE_MAPS_URL =
  import.meta.env.VITE_GOOGLE_MAPS_URL ||
  'https://www.google.com/maps/place//@11.6675453,78.1457427,13z/data=!3m1!4b1?entry=ttu&g_ep=EgoyMDI2MTIxNS4wIKXMDSoASAFQAw%3D%3D';
export const GOOGLE_MAPS_EMBED_URL =
  import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL ||
  'https://maps.google.com/maps?q=11.6675453,78.1457427&z=13&output=embed';

export function buildAdminWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildBookingAdminWhatsAppMessage({
  bookingCode,
  bookingStatus,
  paymentOption,
  paymentStatus,
  customerName,
  customerPhone,
  customerEmail,
  destinationName,
  packageName,
  boatName,
  boatCategory,
  bookingDate,
  slotLabel,
  passengerCount,
  totalAmount,
  paidAmount,
  dueAmount,
  specialRequests,
}) {
  const typeLabel =
    paymentOption === 'advance' || String(paymentStatus).toLowerCase() === 'partial'
      ? 'ADVANCE BOOKING (30%)'
      : 'FULL BOAT BOOKING';

  return [
    `*New ${typeLabel} - Jack Sparrow Boating Adventure*`,
    `Booking Ref: ${bookingCode}`,
    `Status: ${String(bookingStatus || 'confirmed').toUpperCase()} (${String(paymentStatus || 'paid').toUpperCase()})`,
    `Guest: ${customerName || 'Guest'}`,
    `Phone: ${customerPhone || 'N/A'}`,
    customerEmail ? `Email: ${customerEmail}` : null,
    `Destination: ${destinationName || 'Chunnambar Backwaters'}`,
    `Package: ${packageName || 'Boating Voyage'}`,
    `Boat: ${boatName || 'Selected Vessel'}${boatCategory ? ` (${boatCategory})` : ''}`,
    `Date & Slot: ${bookingDate || ''} | ${slotLabel || ''}`,
    `Guests: ${passengerCount || 1}`,
    `Total Fare: ${formatCurrency(totalAmount)}`,
    `Paid Online: ${formatCurrency(paidAmount)}`,
    `Due at Jetty: ${formatCurrency(dueAmount)}`,
    specialRequests ? `Requests: ${specialRequests}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function resolveAssetUrl(path) {
  if (!path) return '/placeholder-boat.jpg';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (ASSET_BASE_URL && path.startsWith('/uploads')) {
    return `${ASSET_BASE_URL}${path}`;
  }
  return path;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const isAdminRoute = config.url?.startsWith('/admin') || config.url === '/auth/admin/me';
  const token = isAdminRoute
    ? localStorage.getItem('azurelagoon_admin_token')
    : localStorage.getItem('azurelagoon_user_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
