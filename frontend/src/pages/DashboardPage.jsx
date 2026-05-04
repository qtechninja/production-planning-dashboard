import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  DollarSign, Percent, AlertTriangle, TrendingUp, ArrowRight,
  CheckCircle, XCircle, AlertCircle, Clock,
} from 'lucide-react';
import { api } from '../lib/api';
import { KpiCard } from '../components/ui/Card';
import { RagBadge } from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';

function formatCurrency(val) {
  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
  return `$${val}`;
}

const kpiIconMap = {
  'Revenue Pipeline': { icon: DollarSign, color: 'emerald' },
  'Capacity Utilization': { icon: Percent, color: 'primary' },
  'Projects At Risk': { icon: AlertTriangle, color: 'red' },
  'Cash Flow Forecast': { icon: TrendingUp, color: 'purple' },
  'On-Time Delivery Rate': { icon: Percent, color: 'amber' },
};

function formatKpiValue(kpi) {
  if (kpi.unit === 'NZD') return formatCurrency(kpi.value);
  if (kpi.unit === '%') return `${kpi.value}%`;
  return kpi.value.toString();
}

function PipelineStatusDot({ status }) {
  if (status === 'healthy') return <CheckCircle className="w-4 h-4 text-emerald-500" />;
  if (status === 'warning') return <AlertCircle className="w-4 h-4 text-amber-500" />;
  return <XCircle className="w-4 h-4 text-red-500" />;
}

function formatRelativeTime(isoString) {
  if (!isoString) return 'Never';
  const diff = Date.now() - new Date(isoString).getTime();
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function DashboardPage() {
  const [kpis, setKpis] = useState(null);
  const [projects, setProjects] = useState(null);
  const [capacity, setCapacity] = useState(null);
  const [pipelines, setPipelines] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api.get('/kpis'),
      api.get('/projects'),
      api.get('/capacity?week=2026-W19'),
      api.get('/pipelines'),
    ])
      .then(([k, p, c, pl]) => {
        setKpis(k.data);
        setProjects(p.data);
        setCapacity(c.data);
        setPipelines(pl.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const ragProjects = projects?.filter(p => p.ragStatus === 'RED' || p.ragStatus === 'AMBER') || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Production Planning Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Live portfolio overview — ERP synced data</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis?.map(kpi => {
          const { icon, color } = kpiIconMap[kpi.name] || { icon: TrendingUp, color: 'primary' };
          return (
            <KpiCard
              key={kpi.id}
              label={kpi.name}
              value={formatKpiValue(kpi)}
              trend={kpi.trend}
              icon={icon}
              color={color}
            />
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Status Matrix */}
        <div className="card">
          <div className="card-body border-b border-gray-100 flex items-center justify-between py-4">
            <h2 className="text-base font-semibold text-gray-900">Project Status Matrix</h2>
            <Link to="/projects" className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Project</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Complete</th>
                  <th className="px-4 py-3 text-right">Hrs vs Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {projects?.slice(0, 8).map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-900 line-clamp-1 max-w-[160px] block" title={p.name}>
                        {p.name.length > 30 ? p.name.slice(0, 30) + '…' : p.name}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <RagBadge status={p.ragStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${p.ragStatus === 'RED' ? 'bg-red-500' : p.ragStatus === 'AMBER' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${p.percentComplete}%` }}
                          />
                        </div>
                        <span className="text-gray-600 text-xs w-8 text-right">{p.percentComplete}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600 text-xs">
                      {p.actualHours}/{p.budgetHours}h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Capacity Chart */}
        <div className="card">
          <div className="card-body border-b border-gray-100 flex items-center justify-between py-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Weekly Capacity Balance</h2>
              <p className="text-xs text-gray-500 mt-0.5">Week 19 — Available vs Required</p>
            </div>
            <Link to="/capacity" className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="card-body pt-4">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={capacity} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#6B7280' }}
                  tickFormatter={v => v.split(' ')[0]}
                />
                <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E5E7EB' }}
                  formatter={(val, name) => [`${val}h`, name]}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="availableHours" name="Available" fill="#3B82F6" radius={[3, 3, 0, 0]} />
                <Bar dataKey="requiredHours" name="Required" fill="#F59E0B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pipeline Status */}
      <div className="card">
        <div className="card-body border-b border-gray-100 flex items-center justify-between py-4">
          <h2 className="text-base font-semibold text-gray-900">Pipeline Status Monitor</h2>
          <Link to="/pipelines" className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium">
            Manage <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
          {pipelines?.map(pl => (
            <div key={pl.id} className="card-body">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{pl.source}</p>
                  <p className="text-xs text-gray-500 mt-0.5">→ {pl.destination}</p>
                </div>
                <PipelineStatusDot status={pl.status} />
              </div>
              <div className="mt-3 space-y-1">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  {formatRelativeTime(pl.lastSyncAt)}
                </div>
                <p className="text-xs text-gray-500">{pl.recordCount.toLocaleString()} records</p>
                {pl.errorMessage && (
                  <p className="text-xs text-red-600 mt-1 line-clamp-1">{pl.errorMessage}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
