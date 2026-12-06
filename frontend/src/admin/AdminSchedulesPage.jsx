import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminSchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    package_id: '',
    slot_label: '',
    start_time: '09:00',
    end_time: '10:30',
    max_slots_capacity: 20,
    status: 'active',
  });

  async function load() {
    setLoading(true);
    try {
      const [sRes, pRes] = await Promise.all([
        api.get('/admin/schedules'),
        api.get('/admin/packages'),
      ]);
      setSchedules(sRes.data.schedules || []);
      const pkgs = pRes.data.packages || [];
      setPackages(pkgs);
      if (pkgs[0] && !form.package_id) {
        setForm((prev) => ({ ...prev, package_id: String(pkgs[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/schedules', form);
    setForm((prev) => ({ ...prev, slot_label: '' }));
    load();
  };

  const toggleStatus = async (s) => {
    await api.put(`/admin/schedules/${s.id}`, {
      status: s.status === 'active' ? 'inactive' : 'active',
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this time slot?')) return;
    await api.delete(`/admin/schedules/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Time Slots & Schedules</h1>
        <p className="text-sm text-slate-500">Manage departure windows and passenger capacity per package.</p>
      </div>

      <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl bg-white p-5 shadow-sm border border-slate-200 sm:grid-cols-6 items-end">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Package</label>
          <select value={form.package_id} onChange={(e) => setForm({ ...form, package_id: e.target.value })} className="input-field !py-2">
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Slot Label</label>
          <input required placeholder="e.g. Sunrise (06:30 AM)" value={form.slot_label} onChange={(e) => setForm({ ...form, slot_label: e.target.value })} className="input-field !py-2" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Start - End</label>
          <div className="flex gap-1">
            <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="input-field !py-2 !px-2" />
            <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="input-field !py-2 !px-2" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Capacity</label>
          <input type="number" min="1" value={form.max_slots_capacity} onChange={(e) => setForm({ ...form, max_slots_capacity: e.target.value })} className="input-field !py-2" />
        </div>
        <button type="submit" className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" /> Add Slot
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Package</th>
                <th className="p-3.5">Slot Label</th>
                <th className="p-3.5">Window</th>
                <th className="p-3.5">Capacity</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schedules.map((s) => (
                <tr key={s.id}>
                  <td className="p-3.5 font-semibold text-navy-900">{s.package_name}</td>
                  <td className="p-3.5">{s.slot_label}</td>
                  <td className="p-3.5 font-mono">{s.start_time} – {s.end_time}</td>
                  <td className="p-3.5">{s.max_slots_capacity} guests</td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => toggleStatus(s)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${s.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}
                    >
                      {s.status}
                    </button>
                  </td>
                  <td className="p-3.5">
                    <button type="button" onClick={() => handleDelete(s.id)} className="text-rose-600 hover:underline">
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
