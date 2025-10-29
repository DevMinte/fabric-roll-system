import { useState, useEffect } from 'react';
import { api, type BackendRoll } from '../lib/api';
type UIRoll = {
  id: string;
  style: string;
  roll_id: string;
  fabric_width: number;
  width_shrinkage: number;
  current_length: number;
  location: string;
  is_balance_roll: boolean;
};
import { Edit2, Trash2, Plus } from 'lucide-react';

export default function FabricRollEntry() {
  const [rolls, setRolls] = useState<UIRoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState('');
  const [formData, setFormData] = useState({
    style: '',
    roll_id: '',
    fabric_width: '',
    width_shrinkage: '',
    length: '',
    location: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchRolls();
  }, []);

  async function fetchRolls() {
    try {
      setLoading(true);
      const res = await api.getRolls();
      const list = (res.data || []).map(mapBackendRollToUI);
      setRolls(list);
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to load rolls');
    } finally {
      setLoading(false);
    }
  }

  function mapBackendRollToUI(r: BackendRoll): UIRoll {
    return {
      id: r.id,
      style: r.style?.name || '',
      roll_id: r.rollId,
      fabric_width: r.fabricWidth,
      width_shrinkage: r.widthShrinkage,
      current_length: r.length,
      location: r.location,
      is_balance_roll: r.isBalance,
    };
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateRoll(editingId, {
          style: formData.style,
          fabricWidth: parseFloat(formData.fabric_width),
          widthShrinkage: parseFloat(formData.width_shrinkage),
          length: parseFloat(formData.length),
          location: formData.location,
        });
      } else {
        await api.createRoll({
          style: formData.style,
          rollId: formData.roll_id,
          fabricWidth: parseFloat(formData.fabric_width),
          widthShrinkage: parseFloat(formData.width_shrinkage),
          length: parseFloat(formData.length),
          location: formData.location,
        });
      }
      showMessage('success', editingId ? 'Roll updated successfully' : 'Roll added successfully');
      await fetchRolls();
      resetForm();
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to save roll');
    }
  };

  const handleEdit = (roll: UIRoll) => {
    setFormData({
      style: roll.style,
      roll_id: roll.roll_id,
      fabric_width: roll.fabric_width.toString(),
      width_shrinkage: roll.width_shrinkage.toString(),
      length: roll.current_length.toString(),
      location: roll.location,
    });
    setEditingId(roll.id);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this roll?')) return;
    try {
      await api.deleteRoll(id);
      await fetchRolls();
      showMessage('success', 'Roll deleted successfully');
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to delete roll');
    }
  };

  const resetForm = () => {
    setFormData({
      style: '',
      roll_id: '',
      fabric_width: '',
      width_shrinkage: '',
      length: '',
      location: '',
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Search</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Style, Roll ID, Location"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Filter by Style</label>
            <select
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              {[...new Set(rolls.map((r) => r.style))].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Plus size={24} className="text-blue-600" />
          {editingId ? 'Edit Roll' : 'Create New Roll'}
        </h2>

        {message && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Style <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.style}
              onChange={(e) => setFormData({ ...formData, style: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Roll ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.roll_id}
              onChange={(e) => setFormData({ ...formData, roll_id: e.target.value })}
              disabled={!!editingId}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Fabric Width <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.fabric_width}
              onChange={(e) => setFormData({ ...formData, fabric_width: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Width Shrinkage (±) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.width_shrinkage}
              onChange={(e) => setFormData({ ...formData, width_shrinkage: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Length (m) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              required
              min="0.01"
              value={formData.length}
              onChange={(e) => setFormData({ ...formData, length: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-3 flex gap-2">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              {editingId ? 'Update Roll' : 'Add Roll'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">All Fabric Rolls</h2>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading...</div>
          ) : rolls.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No fabric rolls found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Style
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Roll ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Fabric Width
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Width Shrinkage
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Length (m)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {rolls
                  .filter((r) => (styleFilter ? r.style === styleFilter : true))
                  .filter((r) => {
                    if (!search.trim()) return true;
                    const q = search.toLowerCase();
                    return (
                      r.style.toLowerCase().includes(q) ||
                      r.roll_id.toLowerCase().includes(q) ||
                      r.location.toLowerCase().includes(q)
                    );
                  })
                  .map((roll) => (
                  <tr key={roll.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.style}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                      {roll.roll_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.fabric_width}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.width_shrinkage}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.current_length}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.location}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          roll.is_balance_roll
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {roll.is_balance_roll ? 'Balance' : 'Full'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(roll)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(roll.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
