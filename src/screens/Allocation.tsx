import { useState, useEffect } from 'react';
import { api } from '../lib/api';
type FabricRoll = {
  id: string;
  roll_id: string;
  location: string;
  current_length: number;
  is_balance_roll: boolean;
  style: string;
};
import { Package } from 'lucide-react';

export default function Allocation() {
  const [styles, setStyles] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedStyle, setSelectedStyle] = useState('');
  const [requiredLength, setRequiredLength] = useState('');
  const [availableRolls, setAvailableRolls] = useState<FabricRoll[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchStyles();
  }, []);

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

  const handleFindRolls = async () => {
    if (!selectedStyle || !requiredLength) {
      showMessage('error', 'Please select a style and enter required length');
      return;
    }

    const required = parseFloat(requiredLength);
    if (required <= 0) {
      showMessage('error', 'Required length must be greater than 0');
      return;
    }

    try {
      const style = styles.find((s) => s.name === selectedStyle);
      if (!style) {
        showMessage('error', 'Selected style not found');
        return;
      }
      const res = await api.availableRolls({ styleId: style.id, requiredLength: required });
      const rolls = res.data?.rolls || [];
      const ui: FabricRoll[] = rolls.map((r: any) => ({
        id: r.id,
        roll_id: r.rollId,
        location: r.location,
        current_length: r.length,
        is_balance_roll: r.isBalance,
        style: r.style?.name || '',
      }));
      setAvailableRolls(ui);
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to fetch available rolls');
    }
    setShowResults(true);

    if (availableRolls.length === 0) {
      showMessage('error', 'No rolls available with sufficient length');
    }
  };

  const handleConsume = async (roll: FabricRoll) => {
    try {
      const required = parseFloat(requiredLength);
      const res = await api.consume({ rollId: roll.id, requiredLength: required });
      if (res.data.rollDeleted) {
        setAvailableRolls((prev) => prev.filter((r) => r.id !== roll.id));
      } else if (res.data.updatedRoll) {
        const updated = res.data.updatedRoll;
        setAvailableRolls((prev) =>
          prev.map((r) =>
            r.id === roll.id
              ? { ...r, current_length: updated.length, is_balance_roll: updated.isBalance }
              : r
          )
        );
      }
      const newBalance = res.data.rollDeleted ? 0 : res.data.updatedRoll?.length || 0;
      showMessage(
        'success',
        `Roll ${roll.roll_id} consumed. ${newBalance > 0 ? `New balance: ${newBalance.toFixed(2)}m` : 'Roll depleted'}`
      );
    } catch (e: any) {
      showMessage('error', e.message || 'Failed to consume roll');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Package size={24} className="text-blue-600" />
          Enter Requirement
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
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Select Style <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedStyle}
              onChange={(e) => {
                setSelectedStyle(e.target.value);
                setShowResults(false);
                setAvailableRolls([]);
              }}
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
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Required Length (m) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={requiredLength}
              onChange={(e) => {
                setRequiredLength(e.target.value);
                setShowResults(false);
                setAvailableRolls([]);
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter length"
            />
          </div>

          <div>
            <button
              onClick={handleFindRolls}
              disabled={!selectedStyle || !requiredLength}
              className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              Find Available Rolls
            </button>
          </div>
        </div>
      </div>

      {showResults && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800">Available Rolls</h2>
            <p className="text-sm text-slate-600 mt-1">
              Sorted by Balance Rolls first, then by smallest usable roll
            </p>
          </div>

          <div className="overflow-x-auto">
            {availableRolls.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No rolls available with sufficient length for this requirement
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Roll ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Available Length (m)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Roll Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {availableRolls.map((roll) => (
                    <tr key={roll.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                        {roll.roll_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{roll.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {roll.current_length.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            roll.is_balance_roll
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {roll.is_balance_roll ? 'Balance Roll' : 'Full Roll'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        <button
                          onClick={() => handleConsume(roll)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                          Consume
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
