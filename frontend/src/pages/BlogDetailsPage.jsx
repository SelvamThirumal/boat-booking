import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BlogDetailsPage() {
  const { idOrSlug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/blogs/${idOrSlug}`)
      .then((res) => setBlog(res.data.blog))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [idOrSlug]);

  if (loading) return <div className="pt-28"><LoadingSpinner fullScreen /></div>;
  if (!blog) {
    return (
      <div className="pt-36 pb-24 text-center px-4">
        <div className="frosted-card mx-auto max-w-md p-8">
          <h2 className="font-display text-3xl font-bold text-slate-950">Article not found</h2>
          <Link to="/blog" className="btn-primary mt-6">Back to Blog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="frosted-card p-7 sm:p-8">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Coastal Journal
          </Link>

          <div className="mt-4">
            <span className="inline-block rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-bold text-teal-800">
              {blog.category}
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold text-slate-950 sm:text-5xl">{blog.title}</h1>

          <div className="mt-4 flex flex-wrap gap-5 text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-teal-700" /> {blog.author_name}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-teal-700" /> {blog.read_time_minutes} min read</span>
            {blog.published_at && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-teal-700" /> {new Date(blog.published_at).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="mt-8 h-96 w-full overflow-hidden rounded-3xl border border-white/80 shadow-xl">
          <img
            src={resolveAssetUrl(blog.cover_image_url)}
            alt={blog.title}
            className="h-full w-full scale-[1.01] object-cover"
          />
        </div>

        <div className="frosted-card mt-8 space-y-5 p-8 text-base leading-relaxed text-slate-800">
          {String(blog.content || '')
            .split('\n\n')
            .map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
        </div>
      </article>
    </div>
  );
}
