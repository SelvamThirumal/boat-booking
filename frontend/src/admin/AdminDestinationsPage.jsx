import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const INITIAL = {
  name: '',
  tagline: '',
  description: '',
  location_details: '',
  best_time: '',
  highlights: '',
  is_popular: true,
  display_order: 1,
  status: 'active',
  image_url: '',
};

export default function AdminDestinationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [file, setFile] = useState(null);
  const [showForm, setShowForm] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/destinations');
      setItems(data.destinations || []);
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

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name,
      tagline: item.tagline || '',
      description: item.description,
      location_details: item.location_details,
      best_time: item.best_time || '',
      highlights: (item.highlights || []).join(', '),
      is_popular: item.is_popular,
      display_order: item.display_order,
      status: item.status,
      image_url: item.image_url,
    });
    setFile(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (file) fd.append('image', file);

    if (editing) {
      await api.put(`/admin/destinations/${editing.id}`, fd);
    } else {
      await api.post('/admin/destinations', fd);
    }
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this destination?')) return;
    await api.delete(`/admin/destinations/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">Destinations Management</h1>
          <p className="text-sm text-slate-500">Add, edit, upload imagery, and toggle destination visibility.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" /> Add Destination
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200 space-y-4">
          <h2 className="font-display text-2xl font-bold">{editing ? 'Edit Destination' : 'New Destination'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Destination Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            <input placeholder="Tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="input-field" />
            <input required placeholder="Location Details *" value={form.location_details} onChange={(e) => setForm({ ...form, location_details: e.target.value })} className="input-field" />
            <input placeholder="Best Time to Visit" value={form.best_time} onChange={(e) => setForm({ ...form, best_time: e.target.value })} className="input-field" />
          </div>
          <textarea required rows={3} placeholder="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          <input placeholder="Highlights (comma separated)" value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} className="input-field" />

          <div className="grid gap-4 sm:grid-cols-3 items-center">
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer">
              <Upload className="h-4 w-4 text-teal-600" />
              <span>{file ? file.name : 'Upload Destination Photo'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
            </label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={form.is_popular} onChange={(e) => setForm({ ...form, is_popular: e.target.checked })} />
              Feature in Popular Destinations
            </label>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary !py-2.5 text-xs">Save Destination</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 text-xs">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200">
              <img src={resolveAssetUrl(item.image_url)} alt={item.name} className="h-44 w-full object-cover" />
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-navy-900">{item.name}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${item.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => openEdit(item)} className="btn-outline !py-1.5 !px-3 text-xs">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(item.id)} className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">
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
