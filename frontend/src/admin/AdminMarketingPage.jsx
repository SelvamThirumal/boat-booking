import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Star, Trash2, XCircle } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_amount: 500,
    max_discount_amount: 500,
    valid_from: new Date().toISOString().slice(0, 10),
    valid_until: '2028-12-31',
    status: 'active',
  });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/coupons');
      setCoupons(data.coupons || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/coupons', form);
    setForm((prev) => ({ ...prev, code: '', title: '', description: '' }));
    load();
  };

  const toggleStatus = async (c) => {
    await api.put(`/admin/coupons/${c.id}`, {
      status: c.status === 'active' ? 'inactive' : 'active',
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await api.delete(`/admin/coupons/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Coupons & Promo Offers</h1>
        <p className="text-sm text-slate-500">Create percentage or flat discounts validated in Step 3 checkout.</p>
      </div>

      <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl bg-white p-5 shadow-sm border border-slate-200 sm:grid-cols-4">
        <input required placeholder="Code (e.g. MONSOON20)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-field uppercase font-mono" />
        <input required placeholder="Offer Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
        <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className="input-field">
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed INR</option>
        </select>
        <input required type="number" placeholder="Value" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="input-field" />
        <input type="number" placeholder="Min Order INR" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} className="input-field" />
        <input type="date" value={form.valid_from} onChange={(e) => setForm({ ...form, valid_from: e.target.value })} className="input-field" />
        <input type="date" value={form.valid_until} onChange={(e) => setForm({ ...form, valid_until: e.target.value })} className="input-field" />
        <button type="submit" className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" /> Create Coupon
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-lg">{c.code}</span>
                <button
                  type="button"
                  onClick={() => toggleStatus(c)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${c.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}
                >
                  {c.status}
                </button>
              </div>
              <h3 className="font-bold text-navy-900">{c.title}</h3>
              <p className="text-xs text-slate-500">
                {c.discount_type === 'percentage' ? `${c.discount_value}% off` : `${formatCurrency(c.discount_value)} off`} • Min {formatCurrency(c.min_order_amount)} • Used {c.used_count}x
              </p>
              <div className="flex justify-between items-center pt-2 text-[11px] text-slate-400">
                <span>{c.valid_from} → {c.valid_until}</span>
                <button type="button" onClick={() => handleDelete(c.id)} className="text-rose-600 hover:underline">
                  <Trash2 className="h-3.5 w-3.5 inline" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews');
      setReviews(data.reviews || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const updateReview = async (id, payload) => {
    await api.patch(`/admin/reviews/${id}`, payload);
    load();
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete review?')) return;
    await api.delete(`/admin/reviews/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Guest Reviews Moderation</h1>
        <p className="text-sm text-slate-500">Approve guest testimonials and feature top stories on the homepage.</p>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm border border-slate-200 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-navy-900">{r.customer_name}</span>
                  <span className="text-xs text-slate-400">({r.customer_location || 'Guest'})</span>
                  <span className="flex items-center text-amber-500 text-xs font-bold">
                    <Star className="h-3.5 w-3.5 fill-current mr-0.5" /> {r.rating}/5
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${r.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : r.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                    {r.status}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-800">{r.title}</p>
                <p className="text-xs text-slate-600">{r.comment}</p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button type="button" onClick={() => updateReview(r.id, { status: 'approved' })} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5 inline mr-1" /> Approve
                </button>
                <button type="button" onClick={() => updateReview(r.id, { is_featured: !r.is_featured })} className="btn-outline !py-1.5 !px-3 text-xs">
                  {r.is_featured ? 'Unfeature' : 'Feature'}
                </button>
                <button type="button" onClick={() => updateReview(r.id, { status: 'rejected' })} className="rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-700">
                  <XCircle className="h-3.5 w-3.5 inline mr-1" /> Reject
                </button>
                <button type="button" onClick={() => deleteReview(r.id)} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs text-rose-600">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
