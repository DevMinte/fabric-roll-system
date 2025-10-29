import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type Log = {
  id: string;
  styleName: string;
  rollIdUsed: string;
  lengthConsumed: number;
  balanceLength: number;
  createdAt: string;
};

export default function AllocationLogs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [styleFilter, setStyleFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    try {
      setLoading(true);
      const res = await api.getAllocationLogs({ styleName: styleFilter || undefined, limit: 100 });
      setLogs(res.data || []);
    } catch (e: any) {
      setMessage(e.message || 'Failed to load logs');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="flex items-end gap-4">
          <div className="w-full max-w-xs">
            <label className="block text-sm font-medium text-slate-700 mb-1">Filter by Style (optional)</label>
            <input
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value)}
              placeholder="e.g., 666765"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={fetchLogs}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">Allocation Logs</h2>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading...</div>
          ) : logs.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No logs found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Style</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Roll ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Consumed (m)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Balance (m)</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{log.styleName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">{log.rollIdUsed}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{log.lengthConsumed}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{log.balanceLength}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {message && <div className="p-4 text-red-700 bg-red-50">{message}</div>}
      </div>
    </div>
  );
}


