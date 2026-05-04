import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';
import { TrendingDown, TrendingUp, Minus, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { Card, CardBody } from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';

const WEEK_LABELS = {
  '2026-W19': 'Week 19 (5–9 May)',
  '2026-W20': 'Week 20 (12–16 May)',
  '2026-W21': 'Week 21 (19–23 May)',
  '2026-W22': 'Week 22 (26–30 May)',
};

function GapIndicator({ gap }) {
  if (gap < -20) return (
    <div className="flex items-center gap-1 text-red-600 text-xs font-medium">
      <TrendingDown className="w-3.5 h-3.5" />
      <span>{Math.abs(gap)}h shortfall</span>
    </div>
  );
  if (gap > 20) return (
    <div className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
      <TrendingUp className="w-3.5 h-3.5" />
      <span>{gap}h surplus</span>
    </div>
  );
  return (
    <div className="flex items-center gap-1 text-gray-500 text-xs">
      <Minus className="w-3.5 h-3.5" />
      <span>Balanced</span>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const avail = payload.find(p => p.dataKey === 'availableHours')?.value || 0;
  const req = payload.find(p => p.dataKey === 'requiredHours')?.value || 0;
  const gap = avail - req;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-900 mb-2">{label}</p>
      <p className="text-primary-600">Available: <strong>{avail}h</strong></p>
      <p className="text-amber-600">Required: <strong>{req}h</strong></p>
      <p className={`mt-1 font-medium ${gap < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
        Gap: {gap >= 0 ? '+' : ''}{gap}h
      </p>
    </div>
  );
};

export default function CapacityPage() {
  const [weeks, setWeeks] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState('2026-W19');
  const [stations, setStations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = (week) => {
    setLoading(true);
    setError(null);
    api.get(`/capacity?week=${week}`)
      .then(res => {
        setStations(res.data);
        if (res.weeks?.length) setWeeks(res.weeks);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(selectedWeek); }, [selectedWeek]);

  const totalAvailable = stations?.reduce((s, r) => s + r.availableHours, 0) || 0;
  const totalRequired = stations?.reduce((s, r) => s + r.requiredHours, 0) || 0;
  const totalGap = totalAvailable - totalRequired;
  const utilizationPct = totalAvailable > 0 ? Math.round((totalRequired / totalAvailable) * 100) : 0;
  const shortfallStations = stations?.filter(s => s.gapHours < -10) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Capacity Balance</h1>
          <p className="mt-1 text-sm text-gray-500">Available vs required hours per workstation</p>
        </div>
      </div>

      {/* Week selector */}
      <div className="flex gap-2 flex-wrap">
        {(weeks.length ? weeks : Object.keys(WEEK_LABELS)).map(w => (
          <button
            key={w}
            onClick={() => setSelectedWeek(w)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              selectedWeek === w
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {WEEK_LABELS[w] || w}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading capacity data…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(selectedWeek)} />
      ) : (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardBody>
                <p className="text-xs font-medium text-gray-500">Total Available</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{totalAvailable}h</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-xs font-medium text-gray-500">Total Required</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{totalRequired}h</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-xs font-medium text-gray-500">Net Gap</p>
                <p className={`text-2xl font-bold mt-1 ${totalGap < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {totalGap >= 0 ? '+' : ''}{totalGap}h
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-xs font-medium text-gray-500">Utilization</p>
                <p className={`text-2xl font-bold mt-1 ${utilizationPct > 100 ? 'text-red-600' : utilizationPct > 85 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {utilizationPct}%
                </p>
              </CardBody>
            </Card>
          </div>

          {/* Shortfall alert */}
          {shortfallStations.length > 0 && (
            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Capacity shortfall detected</p>
                <p className="text-sm text-amber-700 mt-0.5">
                  {shortfallStations.map(s => `${s.name} (${s.gapHours}h)`).join(', ')}
                </p>
              </div>
            </div>
          )}

          {/* Bar Chart */}
          <Card>
            <CardBody className="border-b border-gray-100 py-4">
              <h2 className="text-base font-semibold text-gray-900">
                {WEEK_LABELS[selectedWeek] || selectedWeek} — Workstation Capacity
              </h2>
            </CardBody>
            <CardBody className="pt-4">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={stations} margin={{ top: 8, right: 16, left: -10, bottom: 0 }} barSize={22}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#6B7280' }}
                    tickFormatter={v => v.split(' ')[0]}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} unit="h" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconSize={12} wrapperStyle={{ fontSize: 13 }} />
                  <ReferenceLine y={0} stroke="#E5E7EB" />
                  <Bar dataKey="availableHours" name="Available Hours" radius={[4, 4, 0, 0]}>
                    {stations?.map((entry, i) => (
                      <Cell key={i} fill={entry.gapHours < -10 ? '#93C5FD' : '#3B82F6'} />
                    ))}
                  </Bar>
                  <Bar dataKey="requiredHours" name="Required Hours" radius={[4, 4, 0, 0]}>
                    {stations?.map((entry, i) => (
                      <Cell key={i} fill={entry.gapHours < -10 ? '#EF4444' : '#F59E0B'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          {/* Station detail table */}
          <Card>
            <CardBody className="border-b border-gray-100 py-4">
              <h2 className="text-base font-semibold text-gray-900">Station Detail</h2>
            </CardBody>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                    <th className="px-4 py-3 text-left">Workstation</th>
                    <th className="px-4 py-3 text-right">Available</th>
                    <th className="px-4 py-3 text-right">Required</th>
                    <th className="px-4 py-3 text-right">Gap</th>
                    <th className="px-4 py-3 text-right">Utilization</th>
                    <th className="px-4 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {stations?.map(s => {
                    const util = s.availableHours > 0 ? Math.round((s.requiredHours / s.availableHours) * 100) : 0;
                    return (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                        <td className="px-4 py-3 text-right text-gray-600">{s.availableHours}h</td>
                        <td className="px-4 py-3 text-right text-gray-600">{s.requiredHours}h</td>
                        <td className={`px-4 py-3 text-right font-medium ${s.gapHours < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {s.gapHours >= 0 ? '+' : ''}{s.gapHours}h
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 bg-gray-200 rounded-full h-1.5">
                              <div
                                className={`h-1.5 rounded-full ${util > 100 ? 'bg-red-500' : util > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${Math.min(util, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-600 w-8">{util}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <GapIndicator gap={s.gapHours} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
