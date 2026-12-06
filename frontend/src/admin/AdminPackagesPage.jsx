import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import api, { formatCurrency, resolveAssetUrl } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const INITIAL = {
  name: '',
  short_description: '',
  description: '',
  duration_minutes: 60,
  base_price: 499,
  min_passengers: 1,
  max_passengers: 20,
  included_facilities: '',
  safety_info: 'Life jackets mandatory for all guests.',
  is_featured: true,
  status: 'active',
  destination_ids: [],
  image_url: '',
};

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [file, setFile] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const [pRes, dRes] = await Promise.all([
        api.get('/admin/packages'),
        api.get('/admin/destinations'),
      ]);
      setPackages(pRes.data.packages || []);
      setDestinations(dRes.data.destinations || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm(INITIAL);
    setFile(null);
    setShowForm(true);
  };

  const openEdit = (pkg) => {
    setEditing(pkg);
    setForm({
      name: pkg.name,
      short_description: pkg.short_description,
      description: pkg.description,
      duration_minutes: pkg.duration_minutes,
      base_price: pkg.base_price,
      min_passengers: pkg.min_passengers,
      max_passengers: pkg.max_passengers,
      included_facilities: (pkg.included_facilities || []).join(', '),
      safety_info: pkg.safety_info,
      is_featured: pkg.is_featured,
      status: pkg.status,
      destination_ids: (pkg.destinations || []).map((d) => d.id),
      image_url: pkg.image_url,
    });
    setFile(null);
    setShowForm(true);
  };

  const toggleDest = (id) => {
    setForm((prev) => ({
      ...prev,
      destination_ids: prev.destination_ids.includes(id)
        ? prev.destination_ids.filter((x) => x !== id)
        : [...prev.destination_ids, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'destination_ids') {
        fd.append(k, JSON.stringify(v));
      } else {
        fd.append(k, String(v));
      }
    });
    if (file) fd.append('image', file);

    if (editing) {
      await api.put(`/admin/packages/${editing.id}`, fd);
    } else {
      await api.post('/admin/packages', fd);
    }
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete or deactivate this package?')) return;
    await api.delete(`/admin/packages/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">Packages Management</h1>
          <p className="text-sm text-slate-500">Create boating packages, set pricing, guest limits, facilities & safety info.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" /> Create Package
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200 space-y-4">
          <h2 className="font-display text-2xl font-bold">{editing ? 'Edit Package' : 'Create Package'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Package Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            <input required placeholder="Short Summary *" value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="input-field" />
            <input required type="number" placeholder="Price (INR) *" value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} className="input-field" />
            <input required type="number" placeholder="Duration (mins) *" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} className="input-field" />
            <input required type="number" placeholder="Min Passengers" value={form.min_passengers} onChange={(e) => setForm({ ...form, min_passengers: e.target.value })} className="input-field" />
            <input required type="number" placeholder="Max Passengers" value={form.max_passengers} onChange={(e) => setForm({ ...form, max_passengers: e.target.value })} className="input-field" />
          </div>
          <textarea required rows={3} placeholder="Detailed Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          <input placeholder="Included Facilities (comma separated)" value={form.included_facilities} onChange={(e) => setForm({ ...form, included_facilities: e.target.value })} className="input-field" />
          <textarea rows={2} placeholder="Safety Information" value={form.safety_info} onChange={(e) => setForm({ ...form, safety_info: e.target.value })} className="input-field" />

          <div>
            <p className="mb-2 text-xs font-bold uppercase text-slate-500">Covered Destinations</p>
            <div className="flex flex-wrap gap-2">
              {destinations.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDest(d.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                    form.destination_ids.includes(d.id)
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 items-center">
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer">
              <Upload className="h-4 w-4 text-teal-600" />
              <span>{file ? file.name : 'Upload Cover Image'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
            </label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Featured on Homepage
            </label>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary !py-2.5 text-xs">Save Package</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 text-xs">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg.id} className="overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200">
              <img src={resolveAssetUrl(pkg.image_url)} alt={pkg.name} className="h-44 w-full object-cover" />
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-700 text-xs">{formatCurrency(pkg.base_price)} / guest • {pkg.duration_minutes}m</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${pkg.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                    {pkg.status}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-navy-900">{pkg.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{pkg.short_description}</p>
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => openEdit(pkg)} className="btn-outline !py-1.5 !px-3 text-xs">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(pkg.id)} className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">
                    <Trash2 className="h-3.5 w-3.5 inline" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
