import { useState, useEffect } from 'react';
import { api } from '../lib/api';
type CategorizationRule = {
  id: string;
  style: string;
  width_tolerance_min: number | null;
  width_tolerance_max: number | null;
  shrinkage_tolerance_min: number | null;
  shrinkage_tolerance_max: number | null;
  created_at?: string;
};
import { Trash2, Plus } from 'lucide-react';

export default function RuleManagement() {
  const [rules, setRules] = useState<CategorizationRule[]>([]);
  const [styles, setStyles] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    styleId: '',
    width_tolerance_min: '',
    width_tolerance_max: '',
    shrinkage_tolerance_min: '',
    shrinkage_tolerance_max: '',
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchRules();
    fetchStyles();
  }, []);

  const fetchRules = async () => {
    try {
      setLoading(true);
      const res = await api.getRules();
      const list = (res.data || []).map((r: any) => ({
        id: r.id,
        style: r.style?.name || '',
        width_tolerance_min: r.widthToleranceMin ?? null,
        width_tolerance_max: r.widthToleranceMax ?? null,
        shrinkage_tolerance_min: r.shrinkageToleranceMin ?? null,
        shrinkage_tolerance_max: r.shrinkageToleranceMax ?? null,
        created_at: undefined,
      }));
      setRules(list);
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to load rules');
    } finally {
      setLoading(false);
    }
  };

  const fetchStyles = async () => {
    try {
      const res = await api.getStyles();
      setStyles(res.data || []);
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to load styles');
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        styleId: formData.styleId,
        widthToleranceMin: parseFloat(formData.width_tolerance_min),
        widthToleranceMax: parseFloat(formData.width_tolerance_max),
        shrinkageToleranceMin: parseFloat(formData.shrinkage_tolerance_min),
        shrinkageToleranceMax: parseFloat(formData.shrinkage_tolerance_max),
      };
      await api.createRule(payload);
      await fetchRules();
      showMessage('success', 'Rule created successfully');
      resetForm();
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to create rule');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this rule?')) return;

    setRules((prev) => prev.filter((r) => r.id !== id));
    showMessage('success', 'Rule deleted successfully');
  };

  const resetForm = () => {
    setFormData({
      styleId: '',
      width_tolerance_min: '',
      width_tolerance_max: '',
      shrinkage_tolerance_min: '',
      shrinkage_tolerance_max: '',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Plus size={24} className="text-blue-600" />
            Create New Rule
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Select Style <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.styleId}
                onChange={(e) => setFormData({ ...formData, styleId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a style</option>
                {styles.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">Width Tolerance</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Minimum</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.width_tolerance_min}
                    onChange={(e) => setFormData({ ...formData, width_tolerance_min: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Maximum</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.width_tolerance_max}
                    onChange={(e) => setFormData({ ...formData, width_tolerance_max: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">Shrinkage Tolerance</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Minimum</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.shrinkage_tolerance_min}
                    onChange={(e) => setFormData({ ...formData, shrinkage_tolerance_min: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Maximum</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.shrinkage_tolerance_max}
                    onChange={(e) => setFormData({ ...formData, shrinkage_tolerance_max: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create Rule
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800">All Rules</h2>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-slate-500">Loading...</div>
            ) : rules.length === 0 ? (
              <div className="p-8 text-center text-slate-500">No rules found</div>
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Rule ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Style
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Width Tolerance
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Shrinkage Tolerance
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {rules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-mono">
                        {rule.id.substring(0, 8)}...
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                        {rule.style}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {rule.width_tolerance_min ?? '-'} to {rule.width_tolerance_max ?? '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {rule.shrinkage_tolerance_min ?? '-'} to {rule.shrinkage_tolerance_max ?? '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        <button
                          onClick={() => handleDelete(rule.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
