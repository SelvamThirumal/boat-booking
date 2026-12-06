import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import api, { formatCurrency, resolveAssetUrl } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = ['Speed Boat', 'Motor Boat', 'Family Boat', 'Premium Boat', 'Group Boat'];

const INITIAL = {
  name: '',
  category: 'Speed Boat',
  capacity: 6,
  base_price: 1500,
  price_type: 'per_boat',
  description: '',
  features: '',
  safety_equipment: 'ISO Life Jackets, Lifebuoy Ring, First Aid Kit',
  availability_status: 'available',
  status: 'active',
  image_url: '',
};

export default function AdminBoatsPage() {
  const [boats, setBoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [file, setFile] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/boats');
      setBoats(data.boats || []);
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

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      name: b.name,
      category: b.category,
      capacity: b.capacity,
      base_price: b.base_price,
      price_type: b.price_type,
      description: b.description,
      features: (b.features || []).join(', '),
      safety_equipment: (b.safety_equipment || []).join(', '),
      availability_status: b.availability_status,
      status: b.status,
      image_url: b.image_url,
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
      await api.put(`/admin/boats/${editing.id}`, fd);
    } else {
      await api.post('/admin/boats', fd);
    }
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this boat?')) return;
    await api.delete(`/admin/boats/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">Boats Fleet Management</h1>
          <p className="text-sm text-slate-500">Manage Speed, Motor, Family, Premium, and Group vessels.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" /> Add Boat
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200 space-y-4">
          <h2 className="font-display text-2xl font-bold">{editing ? 'Edit Boat' : 'Add Boat'}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input required placeholder="Boat Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required type="number" placeholder="Passenger Capacity *" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="input-field" />
            <input required type="number" placeholder="Price (INR) *" value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} className="input-field" />
            <select value={form.price_type} onChange={(e) => setForm({ ...form, price_type: e.target.value })} className="input-field">
              <option value="per_boat">Per Boat (Charter)</option>
              <option value="per_person">Per Person</option>
            </select>
            <select value={form.availability_status} onChange={(e) => setForm({ ...form, availability_status: e.target.value })} className="input-field">
              <option value="available">Available</option>
              <option value="maintenance">Maintenance</option>
              <option value="retired">Retired</option>
            </select>
          </div>
          <textarea required rows={3} placeholder="Vessel Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          <div className="grid gap-4 sm:grid-cols-2">
            <input placeholder="Features (comma separated)" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className="input-field" />
            <input placeholder="Safety Equipment (comma separated)" value={form.safety_equipment} onChange={(e) => setForm({ ...form, safety_equipment: e.target.value })} className="input-field" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer">
              <Upload className="h-4 w-4 text-teal-600" />
              <span>{file ? file.name : 'Upload Boat Photo'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
            </label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary !py-2.5 text-xs">Save Boat</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 text-xs">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {boats.map((b) => (
            <div key={b.id} className="overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200">
              <img src={resolveAssetUrl(b.image_url)} alt={b.name} className="h-44 w-full object-cover" />
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-teal-700">{b.category} • Cap: {b.capacity}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${b.availability_status === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {b.availability_status}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-navy-900">{b.name}</h3>
                <p className="text-xs font-semibold text-slate-600">
                  {formatCurrency(b.base_price)} {b.price_type === 'per_boat' ? '/ charter' : '/ person'}
                </p>
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => openEdit(b)} className="btn-outline !py-1.5 !px-3 text-xs">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(b.id)} className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">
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
