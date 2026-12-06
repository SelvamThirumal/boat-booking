import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, User } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api';
import SectionHeading from '../components/SectionHeading';
import LoadingSpinner from '../components/LoadingSpinner';
import { HorizontalParallaxTrack, ParallaxWaveAccent } from '../components/HorizontalParallax';

export default function BlogPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/blogs')
      .then((res) => setBlogs(res.data.blogs || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="relative pt-28 pb-20 overflow-x-clip">
      <ParallaxWaveAccent direction="right" variant="dark" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HorizontalParallaxTrack direction="left" distance={18} pointerStrength={6}>
          <SectionHeading
            eyebrow="Coastal Journal"
            title="Stories from the Backwaters"
            subtitle="Field guides, ecological notes, heritage routes, and safety tips from our marine crew."
          />
        </HorizontalParallaxTrack>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <HorizontalParallaxTrack direction="right" distance={24} pointerStrength={-8} className="mt-12">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((post) => (
                <article key={post.id} className="frosted-card flex flex-col overflow-hidden">
                  <div className="h-56 w-full overflow-hidden">
                    <img
                      src={resolveAssetUrl(post.cover_image_url)}
                      alt={post.title}
                      className="h-full w-full scale-[1.01] object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 font-semibold text-teal-800">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-teal-700" /> {post.read_time_minutes} min
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-bold text-slate-950">{post.title}</h2>
                    <p className="mt-2 text-sm text-slate-700">{post.excerpt}</p>
                    <div className="mt-auto pt-5 flex items-center justify-between border-t border-slate-200">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <User className="h-3.5 w-3.5 text-teal-700" /> {post.author_name}
                      </span>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-slate-950 hover:underline"
                      >
                        Read More <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </HorizontalParallaxTrack>
        )}
      </div>
    </div>
  );
}
