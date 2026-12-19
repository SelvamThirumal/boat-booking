import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api';
import SectionHeading from '../components/SectionHeading';
import LoadingSpinner from '../components/LoadingSpinner';
import { HorizontalParallaxTrack, ParallaxWaveAccent } from '../components/HorizontalParallax';

const CATEGORIES = ['All', 'Mangroves', 'Boats', 'Backwaters', 'Beaches', 'Sunset', 'Safety & Crew'];

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    setLoading(true);
    const url = category === 'All' ? '/gallery' : `/gallery?category=${encodeURIComponent(category)}`;
    api
      .get(url)
      .then((res) => setItems(res.data.items || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') setLightboxIdx((prev) => (prev > 0 ? prev - 1 : items.length - 1));
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev < items.length - 1 ? prev + 1 : 0));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, items.length]);

  return (
    <div className="relative pt-28 pb-20 overflow-x-clip">
      <ParallaxWaveAccent direction="left" variant="dark" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HorizontalParallaxTrack direction="left" distance={18} pointerStrength={6}>
          <SectionHeading
            eyebrow="Gallery"
            title="Life Along the Backwaters"
            subtitle="Filter by mangroves, fleet vessels, golden sunsets, beaches, and crew safety."
          />
        </HorizontalParallaxTrack>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-navy-900 text-white shadow'
                  : 'border border-slate-200 bg-white/[0.92] text-slate-950 backdrop-blur-md hover:border-teal-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <HorizontalParallaxTrack direction="right" distance={24} pointerStrength={-8} className="mt-10">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="frosted-panel group relative h-72 overflow-hidden text-left"
                >
                  <img
                    src={resolveAssetUrl(item.image_url)}
                    alt={item.title}
                    className="h-full w-full scale-[1.01] object-cover transition duration-500 group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-transparent" />
                  <div className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-slate-950 opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                    <ZoomIn className="h-4 w-4" />
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-teal-300">
                      {item.category}
                    </span>
                    <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
                    {item.caption && <p className="mt-0.5 line-clamp-1 text-xs text-slate-200">{item.caption}</p>}
                  </div>
                </button>
              ))}
            </div>
          </HorizontalParallaxTrack>
        )}
      </div>

      {/* Lightbox Modal (portaled above Navbar with transparent backdrop) */}
      {lightboxIdx !== null &&
        items[lightboxIdx] &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={items[lightboxIdx].title || 'Gallery image preview'}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-white/20 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              aria-label="Close image preview"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(null);
              }}
              className="fixed right-5 top-5 z-[90] flex h-11 w-11 items-center justify-center rounded-full border border-teal-200 bg-white/95 text-teal-700 shadow-xl transition hover:scale-105 hover:bg-teal-600 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>

            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) => (prev > 0 ? prev - 1 : items.length - 1));
              }}
              className="absolute left-4 z-[85] rounded-full border border-slate-200 bg-white/90 p-3 text-slate-950 shadow-lg transition hover:scale-105 hover:bg-white sm:left-6"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl text-center"
            >
              <div className="mx-auto inline-block overflow-hidden rounded-2xl border border-white/70 bg-white/80 p-1.5 shadow-2xl backdrop-blur-sm">
                <img
                  src={resolveAssetUrl(items[lightboxIdx].image_url)}
                  alt={items[lightboxIdx].title}
                  className="max-h-[72vh] w-auto rounded-xl object-contain"
                />
              </div>
              <div className="mx-auto mt-3 inline-block rounded-2xl border border-white/75 bg-white/90 px-5 py-2.5 shadow-lg backdrop-blur-md">
                <h3 className="font-display text-lg font-bold text-slate-950 sm:text-xl">
                  {items[lightboxIdx].title}
                </h3>
                {items[lightboxIdx].caption && (
                  <p className="mt-0.5 text-xs text-slate-700 sm:text-sm">
                    {items[lightboxIdx].caption}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) => (prev < items.length - 1 ? prev + 1 : 0));
              }}
              className="absolute right-4 z-[85] rounded-full border border-slate-200 bg-white/90 p-3 text-slate-950 shadow-lg transition hover:scale-105 hover:bg-white sm:right-6"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
