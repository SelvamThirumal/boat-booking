import { resolveAssetUrl } from '../services/api';

/**
 * Primary coastal backwater background image used across the Ambient Water layer.
 *
 * To swap images effortlessly:
 * 1) Replace `public/images/coastal-lagoon-bg.jpg`, OR
 * 2) Import an image directly from `src/assets/...` and assign it below, OR
 * 3) Pass any CORS-enabled external HTTPS URL.
 */
export const HERO_WATER_IMAGE_PATH = '/images/backgrounds/scenic-river-mouth.jpg';
export const HERO_WATER_IMAGE_URL = resolveAssetUrl(HERO_WATER_IMAGE_PATH);

export const BACKGROUND_WATER_IMAGE_PATH = '/images/backgrounds/green-mangrove-tunnel.jpg';

export const BACKGROUND_WATER_IMAGE_URL = resolveAssetUrl(BACKGROUND_WATER_IMAGE_PATH);

export const PAGE_BACKGROUND_MAP = {
  '/': '/images/backgrounds/green-mangrove-tunnel.jpg',
  '/destinations': '/images/coastal-lagoon-bg.jpg',
  '/packages': '/images/backgrounds/speed-boat-blue-water.jpg',
  '/booking': '/images/backgrounds/happy-tourists-boat.jpg',
  '/gallery': '/images/backgrounds/sunset-boating.jpg',
  '/about': '/images/backgrounds/about-backwater-bg.jpg',
  '/contact': '/images/backgrounds/fishing-harbour.jpg',
  '/blog': '/images/backgrounds/paradise-beach.jpg',
  '/faq': '/images/backgrounds/safety-life-jacket.jpg',
  '/privacy-policy': '/images/backgrounds/premium-family-boat.jpg',
  '/terms-and-conditions': '/images/backgrounds/mangrove-forest-ride.jpg',
};

export function getPageBackgroundImageUrl(pathname = '/') {
  const cleanPath = String(pathname || '/').toLowerCase();

  if (PAGE_BACKGROUND_MAP[cleanPath]) {
    return resolveAssetUrl(PAGE_BACKGROUND_MAP[cleanPath]);
  }
  if (cleanPath.startsWith('/packages/')) {
    return resolveAssetUrl('/images/backgrounds/mangrove-forest-ride.jpg');
  }
  if (cleanPath.startsWith('/boats/')) {
    return resolveAssetUrl('/images/backgrounds/premium-family-boat.jpg');
  }
  if (cleanPath.startsWith('/booking/confirmation/')) {
    return resolveAssetUrl('/images/backgrounds/sunset-boating.jpg');
  }
  if (cleanPath.startsWith('/blog/')) {
    return resolveAssetUrl('/images/backgrounds/paradise-beach.jpg');
  }

  return BACKGROUND_WATER_IMAGE_URL;
}

/**
 * Ride-matched boat & route images shown in the Booking Preview / Checkout Summary
 * whenever a guest clicks "Book Now" on a package or selects a package in BookingPage.
 * Keyed by package slug (with fallback matching by package id or name).
 */
export const PACKAGE_RIDE_MEDIA = {
  'emerald-mangrove-tunnel-expedition': {
    imagePath: '/uploads/seed/mangrove-forest-ride.jpg',
    vesselLabel: 'Eco Mangrove Cruiser',
    routeCaption: 'Quiet backwater canopy navigation through Chunnambar mangroves',
  },
  'arikamedu-heritage-harbour-trail': {
    imagePath: '/uploads/seed/fishing-harbour.jpg',
    vesselLabel: 'Heritage Harbour Boat',
    routeCaption: 'Scenic harbour trawlers & 2,000-year-old Ariyankuppam riverbanks',
  },
  'paradise-island-river-mouth-escape': {
    imagePath: '/uploads/seed/scenic-river-mouth.jpg',
    vesselLabel: 'Estuary & Island Shuttle',
    routeCaption: 'Chunnambar river mouth estuary crossing to Paradise Beach sandbar',
  },
  'golden-sunset-backwater-soiree': {
    imagePath: '/uploads/seed/sunset-boating.jpg',
    vesselLabel: 'Twilight Sunset Cruiser',
    routeCaption: 'Golden-hour lagoon & estuary panorama cruise',
  },
  'thrill-tide-speed-boat-adventure': {
    imagePath: '/uploads/seed/speed-boat-blue-water.jpg',
    vesselLabel: 'Twin-Outboard Speedster',
    routeCaption: 'High-speed Bay of Bengal coast & turquoise surf run',
  },
};

const ADDITIONAL_RIDE_FALLBACKS = [
  '/uploads/seed/premium-family-boat.jpg',
  '/uploads/seed/happy-tourists-boat.jpg',
  '/uploads/seed/green-mangrove-tunnel.jpg',
  '/uploads/seed/paradise-beach.jpg',
];

export function getPackageRideMedia(pkg) {
  if (!pkg) {
    return {
      imageUrl: resolveAssetUrl('/uploads/seed/premium-family-boat.jpg'),
      fallbackUrl: resolveAssetUrl('/images/coastal-lagoon-bg.jpg'),
      vesselLabel: 'AzureLagoon Vessel',
      routeCaption: 'Guided Chunnambar Backwater Voyage',
    };
  }

  const slug = String(pkg.slug || '').toLowerCase().trim();
  const name = String(pkg.name || '').toLowerCase();

  let matched = PACKAGE_RIDE_MEDIA[slug];
  if (!matched) {
    if (name.includes('mangrove')) matched = PACKAGE_RIDE_MEDIA['emerald-mangrove-tunnel-expedition'];
    else if (name.includes('arikamedu') || name.includes('harbour')) matched = PACKAGE_RIDE_MEDIA['arikamedu-heritage-harbour-trail'];
    else if (name.includes('paradise') || name.includes('river mouth')) matched = PACKAGE_RIDE_MEDIA['paradise-island-river-mouth-escape'];
    else if (name.includes('sunset')) matched = PACKAGE_RIDE_MEDIA['golden-sunset-backwater-soiree'];
    else if (name.includes('speed') || name.includes('thrill')) matched = PACKAGE_RIDE_MEDIA['thrill-tide-speed-boat-adventure'];
  }

  const fallbackIndex = Math.max(0, (Number(pkg.id) || 1) - 1) % ADDITIONAL_RIDE_FALLBACKS.length;
  const chosenPath =
    matched?.imagePath ||
    pkg.image_url ||
    ADDITIONAL_RIDE_FALLBACKS[fallbackIndex];

  return {
    imageUrl: resolveAssetUrl(chosenPath),
    fallbackUrl: resolveAssetUrl(pkg.image_url || ADDITIONAL_RIDE_FALLBACKS[fallbackIndex]),
    vesselLabel: matched?.vesselLabel || `${pkg.duration_minutes || 60} Min Charter`,
    routeCaption: matched?.routeCaption || pkg.short_description || 'Curated Chunnambar Backwater Voyage',
  };
}
