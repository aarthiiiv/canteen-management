import { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Edit2, Trash2, Plus, X, Check } from 'lucide-react';

const inputStyle = {
  backgroundColor: 'var(--bk-surface)',
  borderColor: 'var(--bk-border)',
  color: 'var(--bk-text)',
};

const AdminMenuManager = () => {
  const { user } = useContext(AuthContext);
  const [menuItems, setMenuItems]   = useState([]);
  const [loading, setLoading]       = useState(true);

  // editingId: null = no edit open, 'new' = add new form at top, or item._id for inline edit
  const [editingId, setEditingId]   = useState(null);
  const [formData, setFormData]     = useState({ name: '', price: '', category: 'General' });
  const [saving, setSaving]         = useState(false);
  const formRef                     = useRef(null);

  const fetchMenu = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/menu');
      setMenuItems(data);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => { fetchMenu(); }, []);

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openEdit = (item) => {
    setEditingId(item._id);
    setFormData({ name: item.name, price: item.price, category: item.category });
    // Scroll the form into view after render
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
  };

  const openNew = () => {
    setEditingId('new');
    setFormData({ name: '', price: '', category: 'General' });
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
  };

  const cancelEdit = () => setEditingId(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId === 'new') {
        await axios.post('http://localhost:5000/api/menu', formData, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
      } else {
        await axios.put(`http://localhost:5000/api/menu/${editingId}`, formData, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
      }
      setEditingId(null);
      fetchMenu();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/menu/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (editingId === id) setEditingId(null);
      fetchMenu();
    } catch (e) {
      console.error(e);
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await axios.put(`http://localhost:5000/api/menu/${item._id}`,
        { ...item, availability: !item.availability },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      fetchMenu();
    } catch (e) { console.error(e); }
  };

  // ── Inline edit form (reused for both new and edit) ───────────────────────
  const InlineForm = ({ itemId }) => (
    <tr ref={formRef}>
      <td colSpan="5" className="px-3 py-3 border-b" style={{ borderColor: 'var(--bk-border)', backgroundColor: 'var(--bk-yellow)' }}>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">

            {/* Name */}
            <div className="flex-1 min-w-0">
              <label className="block text-[9px] font-black uppercase tracking-widest mb-1 text-[#5a4800]">Item Name</label>
              <input
                name="name" type="text" required autoFocus
                value={formData.name} onChange={handleChange}
                placeholder="e.g. Chicken Biryani"
                className="w-full rounded-xl border px-3 py-2 text-sm font-bold outline-none"
                style={inputStyle}
              />
            </div>

            {/* Price */}
            <div className="w-full sm:w-28 flex-shrink-0">
              <label className="block text-[9px] font-black uppercase tracking-widest mb-1 text-[#5a4800]">Price ₹</label>
              <input
                name="price" type="number" required min="1"
                value={formData.price} onChange={handleChange}
                placeholder="e.g. 80"
                className="w-full rounded-xl border px-3 py-2 text-sm font-bold outline-none"
                style={inputStyle}
              />
            </div>

            {/* Category */}
            <div className="w-full sm:w-36 flex-shrink-0">
              <label className="block text-[9px] font-black uppercase tracking-widest mb-1 text-[#5a4800]">Category</label>
              <input
                name="category" type="text" required
                value={formData.category} onChange={handleChange}
                placeholder="e.g. Snacks"
                className="w-full rounded-xl border px-3 py-2 text-sm font-bold outline-none"
                style={inputStyle}
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-2 flex-shrink-0 pt-4 sm:pt-0">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white font-black text-sm transition hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: '#0C831F' }}
              >
                <Check className="w-4 h-4" />
                {saving ? 'Saving…' : itemId === 'new' ? 'Add' : 'Save'}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm border transition"
                style={{ backgroundColor: 'var(--bk-surface)', color: 'var(--bk-text2)', borderColor: 'var(--bk-border)' }}
              >
                <X className="w-4 h-4" /> Cancel
              </button>
            </div>
          </div>
        </form>
      </td>
    </tr>
  );

  if (loading) return (
    <div className="flex items-center justify-center py-16 gap-3">
      <div className="w-6 h-6 border-2 border-gray-200 border-t-green-600 rounded-full animate-spin" />
      <span className="text-sm font-semibold" style={{ color: 'var(--bk-text3)' }}>Loading menu…</span>
    </div>
  );

  return (
    <div className="space-y-4">

      {/* ── Top bar ───────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center p-4 rounded-xl border"
        style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
        <div>
          <h2 className="text-lg font-black" style={{ color: 'var(--bk-text)' }}>Menu Items</h2>
          <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--bk-text3)' }}>
            {menuItems.length} items · Tap ✏️ on any row to edit inline
          </p>
        </div>
        <button
          onClick={openNew}
          disabled={editingId === 'new'}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white font-black text-sm transition hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: 'var(--bk-green)' }}
        >
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      {/* ── Table ─────────────────────────────────────────────────────── */}
      <div className="rounded-xl overflow-x-auto border"
        style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
        <table className="w-full text-left border-collapse min-w-[520px]">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-widest border-b"
              style={{ backgroundColor: 'var(--bk-surface2)', borderColor: 'var(--bk-border)', color: 'var(--bk-text3)' }}>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {/* ── "Add new" inline form at top of list ─────────────── */}
            {editingId === 'new' && <InlineForm itemId="new" />}

            {menuItems.map(item => (
              <>
                {/* ── Normal row ─────────────────────────────────────── */}
                <tr
                  key={item._id}
                  className="border-b last:border-0 transition"
                  style={{
                    borderColor: 'var(--bk-border)',
                    backgroundColor: editingId === item._id ? 'rgba(248,203,70,0.08)' : 'transparent',
                  }}
                >
                  <td className="px-4 py-3 font-bold text-sm" style={{ color: 'var(--bk-text)' }}>
                    {item.name}
                  </td>

                  {/* Toggle */}
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleAvailability(item)}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${item.availability ? 'bg-green-500' : 'bg-red-400'}`}
                      title={item.availability ? 'Available — tap to disable' : 'Unavailable — tap to enable'}
                    >
                      <div className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full shadow transition-transform duration-300 ${item.availability ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </td>

                  <td className="px-4 py-3 font-black text-sm" style={{ color: '#0C831F' }}>₹{item.price}</td>

                  <td className="px-4 py-3 text-sm" style={{ color: 'var(--bk-text2)' }}>{item.category}</td>

                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => editingId === item._id ? cancelEdit() : openEdit(item)}
                        className="p-2 rounded-lg transition"
                        style={{
                          backgroundColor: editingId === item._id ? '#FEF3C7' : 'var(--bk-surface2)',
                          color: editingId === item._id ? '#92400E' : '#2563EB',
                        }}
                        title="Edit"
                      >
                        {editingId === item._id ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-2 rounded-lg transition"
                        style={{ backgroundColor: 'var(--bk-surface2)', color: '#DC2626' }}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>

                {/* ── Inline edit form expands right below this row ──── */}
                {editingId === item._id && <InlineForm itemId={item._id} />}
              </>
            ))}

            {menuItems.length === 0 && (
              <tr>
                <td colSpan="5" className="p-12 text-center">
                  <p className="text-2xl mb-2">🍽️</p>
                  <p className="text-sm font-bold" style={{ color: 'var(--bk-text3)' }}>No menu items yet. Tap "Add Item" to get started.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminMenuManager;