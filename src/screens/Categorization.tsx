import { useState, useEffect } from 'react';
import { api } from '../lib/api';
type FabricRoll = {
  id: string;
  roll_id: string;
  fabric_width: number;
  width_shrinkage: number;
  current_length: number;
  location: string;
  style: string;
};
type CategorizationRule = {
  id: string;
  style: string;
  width_tolerance_min: number | null;
  width_tolerance_max: number | null;
  shrinkage_tolerance_min: number | null;
  shrinkage_tolerance_max: number | null;
};
import { Search } from 'lucide-react';

export default function Categorization() {
  const [styles, setStyles] = useState<Array<{ id: string; name: string }>>([]);
  const [rules, setRules] = useState<CategorizationRule[]>([]);
  const [filteredRules, setFilteredRules] = useState<CategorizationRule[]>([]);
  const [categorizedRolls, setCategorizedRolls] = useState<FabricRoll[]>([]);
  const [search, setSearch] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedRuleId, setSelectedRuleId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchStyles();
    fetchRules();
  }, []);

  useEffect(() => {
    if (selectedStyle) {
      const filtered = rules.filter((rule) => rule.style === selectedStyle);
      setFilteredRules(filtered);
      setSelectedRuleId('');
      setCategorizedRolls([]);
    } else {
      setFilteredRules([]);
      setSelectedRuleId('');
      setCategorizedRolls([]);
    }
  }, [selectedStyle, rules]);

  const fetchStyles = async () => {
    try {
      const res = await api.getStyles();
      setStyles(res.data || []);
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to load styles');
    }
  };

  const fetchRules = async () => {
    try {
      const res = await api.getRules();
      const list = (res.data || []).map((r: any) => ({
        id: r.id,
        style: r.style?.name || '',
        width_tolerance_min: r.widthToleranceMin ?? null,
        width_tolerance_max: r.widthToleranceMax ?? null,
        shrinkage_tolerance_min: r.shrinkageToleranceMin ?? null,
        shrinkage_tolerance_max: r.shrinkageToleranceMax ?? null,
      }));
      setRules(list);
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to load rules');
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleViewCategorized = async () => {
    if (!selectedStyle || !selectedRuleId) {
      showMessage('error', 'Please select both style and rule');
      return;
    }

    setLoading(true);

    const selectedRule = rules.find((r) => r.id === selectedRuleId);
    if (!selectedRule) {
      showMessage('error', 'Rule not found');
      setLoading(false);
      return;
    }

    try {
      const res = await api.categorizeByRule(selectedRuleId);
      const rolls = res.data?.categorizedRolls?.rolls || [];
      const ui = rolls.map((r: any) => ({
        id: r.id,
        roll_id: r.rollId,
        fabric_width: r.fabricWidth,
        width_shrinkage: r.widthShrinkage,
        current_length: r.length,
        location: r.location,
        style: r.style?.name || '',
      }));
      setCategorizedRolls(ui);
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to get categorized rolls');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Search size={24} className="text-blue-600" />
          Filter Categorized Rolls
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Style</label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a style</option>
              {styles.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Rule ID</label>
            <select
              value={selectedRuleId}
              onChange={(e) => setSelectedRuleId(e.target.value)}
              disabled={!selectedStyle || filteredRules.length === 0}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
            >
              <option value="">Select a rule</option>
              {filteredRules.map((rule) => (
                <option key={rule.id} value={rule.id}>
                  {rule.id.substring(0, 8)}... (W: {rule.width_tolerance_min ?? '-'} to{' '}
                  {rule.width_tolerance_max ?? '-'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              onClick={handleViewCategorized}
              disabled={!selectedStyle || !selectedRuleId}
              className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              View Categorized Rolls
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">Categorized Rolls</h2>
          <div className="mt-3 max-w-md">
            <label className="block text-sm font-medium text-slate-700 mb-1">Search</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Roll ID or Location"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading...</div>
          ) : categorizedRolls.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              {selectedStyle && selectedRuleId
                ? 'No rolls match the selected criteria'
                : 'Select a style and rule to view categorized rolls'}
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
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
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {categorizedRolls
                  .filter((r) => {
                    if (!search.trim()) return true;
                    const q = search.toLowerCase();
                    return (
                      r.roll_id.toLowerCase().includes(q) ||
                      r.location.toLowerCase().includes(q)
                    );
                  })
                  .map((roll) => (
                  <tr key={roll.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                      {roll.roll_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.fabric_width}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.width_shrinkage}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.current_length}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.location}</td>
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
