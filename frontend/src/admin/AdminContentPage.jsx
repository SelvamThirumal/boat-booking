import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import api, { formatCurrency, resolveAssetUrl } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const GALLERY_CATS = ['Mangroves', 'Boats', 'Backwaters', 'Beaches', 'Sunset', 'Safety & Crew'];

export function AdminGalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', caption: '', category: 'Backwaters', is_instagram: true });
  const [file, setFile] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/gallery');
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select an image file to upload');
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('caption', form.caption);
    fd.append('category', form.category);
    fd.append('is_instagram', String(form.is_instagram));
    fd.append('image', file);
    await api.post('/admin/gallery', fd);
    setForm({ title: '', caption: '', category: 'Backwaters', is_instagram: true });
    setFile(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete image from gallery?')) return;
    await api.delete(`/admin/gallery/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Gallery & Instagram Feed</h1>
        <p className="text-sm text-slate-500">Upload photos directly to the website gallery and Instagram showcase.</p>
      </div>

      <form onSubmit={handleUpload} className="grid gap-3 rounded-2xl bg-white p-5 shadow-sm border border-slate-200 sm:grid-cols-5 items-center">
        <input required placeholder="Photo Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
        <input placeholder="Caption" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="input-field" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
          {GALLERY_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer">
          <Upload className="h-4 w-4 text-teal-600 shrink-0" />
          <span className="truncate">{file ? file.name : 'Choose Image *'}</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
        </label>
        <button type="submit" className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" /> Upload Photo
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200">
              <img src={resolveAssetUrl(item.image_url)} alt={item.title} className="h-40 w-full object-cover" />
              <div className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-teal-700">{item.category}</p>
                  <p className="truncate font-bold text-xs text-navy-900">{item.title}</p>
                </div>
                <button type="button" onClick={() => handleDelete(item.id)} className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminBlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Travel Guide',
    author_name: 'AzureLagoon Editorial',
    read_time_minutes: 4,
    status: 'published',
    cover_image_url: '',
  });
  const [file, setFile] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/blogs');
      setBlogs(data.blogs || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ title: '', excerpt: '', content: '', category: 'Travel Guide', author_name: 'AzureLagoon Editorial', read_time_minutes: 4, status: 'published', cover_image_url: '' });
    setFile(null);
    setShowForm(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      title: b.title,
      excerpt: b.excerpt,
      content: b.content,
      category: b.category,
      author_name: b.author_name,
      read_time_minutes: b.read_time_minutes,
      status: b.status,
      cover_image_url: b.cover_image_url,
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
      await api.put(`/admin/blogs/${editing.id}`, fd);
    } else {
      await api.post('/admin/blogs', fd);
    }
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post?')) return;
    await api.delete(`/admin/blogs/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">Blog Publishing</h1>
          <p className="text-sm text-slate-500">Write travel articles, upload covers, and toggle publish/draft status.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" /> New Blog Post
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Article Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
            <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
            <input placeholder="Author Name" value={form.author_name} onChange={(e) => setForm({ ...form, author_name: e.target.value })} className="input-field" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <input required placeholder="Short Excerpt *" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="input-field" />
          <textarea required rows={6} placeholder="Article Content *" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field" />
          <label className="flex w-fit items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer">
            <Upload className="h-4 w-4 text-teal-600" />
            <span>{file ? file.name : 'Upload Cover Image'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
          </label>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary !py-2.5 text-xs">Save Post</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline !py-2.5 text-xs">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {blogs.map((b) => (
            <div key={b.id} className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
              <img src={resolveAssetUrl(b.cover_image_url)} alt={b.title} className="h-28 w-32 rounded-xl object-cover shrink-0" />
              <div className="flex flex-1 flex-col">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-teal-700">{b.category}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${b.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {b.status}
                  </span>
                </div>
                <h3 className="mt-1 font-bold text-sm text-navy-900 line-clamp-2">{b.title}</h3>
                <div className="mt-auto flex gap-2 pt-2">
                  <button type="button" onClick={() => openEdit(b)} className="btn-outline !py-1 !px-2.5 text-xs">
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(b.id)} className="text-xs font-semibold text-rose-600 px-2">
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

export function AdminFaqsPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ question: '', answer: '', category: 'General', display_order: 1 });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/faqs');
      setFaqs(data.faqs || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/faqs', form);
    setForm({ question: '', answer: '', category: 'General', display_order: faqs.length + 1 });
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/faqs/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">FAQs Management</h1>
        <p className="text-sm text-slate-500">Manage guest help center questions shown on Homepage and FAQ page.</p>
      </div>

      <form onSubmit={handleCreate} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Question *" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="input-field sm:col-span-2" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
        </div>
        <textarea required rows={2} placeholder="Answer *" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="input-field" />
        <button type="submit" className="btn-primary !py-2 text-xs">
          <Plus className="h-4 w-4" /> Add FAQ
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-2.5">
          {faqs.map((f) => (
            <div key={f.id} className="flex items-start justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
              <div>
                <p className="font-bold text-sm text-navy-900">{f.question}</p>
                <p className="mt-1 text-xs text-slate-600">{f.answer}</p>
              </div>
              <button type="button" onClick={() => handleDelete(f.id)} className="text-rose-600 p-1.5">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/messages');
      setMessages(data.messages || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/messages/${id}`, { status });
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/messages/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Contact Messages</h1>
        <p className="text-sm text-slate-500">Website contact inquiries and phone leads captured by the booking chatbot.</p>
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-navy-900">{m.full_name}</span>
                  <span className="ml-2 text-xs text-slate-500">
                    {m.email || 'No email'}{m.phone ? ` • ${m.phone}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={m.status}
                    onChange={(e) => updateStatus(m.id, e.target.value)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button type="button" onClick={() => handleDelete(m.id)} className="text-rose-600 p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs font-bold text-teal-700">{m.subject}</p>
              <p className="text-sm text-slate-600">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const toggleUser = async (u) => {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    await api.patch(`/admin/users/${u.id}/status`, { status: nextStatus });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Registered Customers</h1>
        <p className="text-sm text-slate-500">View customer lifetime bookings, spending, and account status.</p>
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Contact</th>
                <th className="p-3.5">City</th>
                <th className="p-3.5">Bookings</th>
                <th className="p-3.5">Total Spent</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-3.5 font-bold text-navy-900">{u.full_name}</td>
                  <td className="p-3.5">
                    <p>{u.email}</p>
                    <p className="text-slate-400">{u.phone}</p>
                  </td>
                  <td className="p-3.5">{u.city || '-'}</td>
                  <td className="p-3.5 font-semibold">{u.total_bookings}</td>
                  <td className="p-3.5 font-bold text-teal-700">{formatCurrency(u.total_spent)}</td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => toggleUser(u)}
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                        u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {u.status}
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
