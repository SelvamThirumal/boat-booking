import { useEffect, useState } from 'react';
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

      {/* Lightbox Modal */}
      {lightboxIdx !== null && items[lightboxIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/95 p-4 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-6 top-6 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() => setLightboxIdx((prev) => (prev > 0 ? prev - 1 : items.length - 1))}
            className="absolute left-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="max-w-4xl text-center text-white">
            <div className="mx-auto inline-block overflow-hidden rounded-2xl shadow-2xl">
              <img
                src={resolveAssetUrl(items[lightboxIdx].image_url)}
                alt={items[lightboxIdx].title}
                className="max-h-[75vh] w-auto scale-[1.01] object-contain"
              />
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-white">{items[lightboxIdx].title}</h3>
            <p className="mt-1 text-sm text-slate-200">{items[lightboxIdx].caption}</p>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIdx((prev) => (prev < items.length - 1 ? prev + 1 : 0))}
            className="absolute right-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
