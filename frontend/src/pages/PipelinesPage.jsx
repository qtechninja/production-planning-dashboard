import { useState } from 'react';
import {
  CheckCircle, XCircle, AlertCircle, RefreshCw, Clock,
  Database, ArrowRight, Activity,
} from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../hooks/useApi';
import { Card, CardBody } from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import { useToast } from '../components/ui/Toast';

function formatDateTime(isoString) {
  if (!isoString) return 'Never synced';
  return new Date(isoString).toLocaleString('en-NZ', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatRelativeTime(isoString) {
  if (!isoString) return 'Never';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const STATUS_CONFIG = {
  healthy: {
    icon: CheckCircle,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    label: 'Healthy',
    dot: 'bg-emerald-400',
  },
  warning: {
    icon: AlertCircle,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    label: 'Warning',
    dot: 'bg-amber-400',
  },
  error: {
    icon: XCircle,
    color: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-200',
    label: 'Error',
    dot: 'bg-red-400',
  },
  syncing: {
    icon: RefreshCw,
    color: 'text-primary-500',
    bg: 'bg-primary-50',
    border: 'border-primary-200',
    label: 'Syncing',
    dot: 'bg-primary-400',
  },
};

const SOURCE_DESCRIPTIONS = {
  'AGDA': 'Accounting & financial transactions',
  'Visma Net': 'ERP finance & procurement data',
  'NextProject': 'Project management & scheduling',
  'MES': 'Manufacturing execution & shop floor',
};

function PipelineCard({ pipeline, onSync }) {
  const [syncing, setSyncing] = useState(false);
  const { addToast } = useToast();
  const config = STATUS_CONFIG[pipeline.status] || STATUS_CONFIG.healthy;
  const Icon = config.icon;

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await onSync(pipeline.id);
      if (result.status === 'healthy') {
        addToast(`${pipeline.source} synced — ${result.recordCount} records`, 'success');
      } else {
        addToast(`${pipeline.source} sync failed: ${result.errorMessage}`, 'error');
      }
    } catch (e) {
      addToast(`Sync failed: ${e.message}`, 'error');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className={`card border-2 ${pipeline.status === 'error' ? 'border-red-200' : pipeline.status === 'warning' ? 'border-amber-200' : 'border-gray-200'}`}>
      <CardBody>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.bg}`}>
              <Database className={`w-5 h-5 ${config.color}`} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">{pipeline.source}</h3>
              <p className="text-xs text-gray-500">{SOURCE_DESCRIPTIONS[pipeline.source] || pipeline.destination}</p>
            </div>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${config.dot} ${syncing ? 'animate-pulse' : ''}`} />
            {syncing ? 'Syncing…' : config.label}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
          <ArrowRight className="w-3.5 h-3.5" />
          <span>{pipeline.destination}</span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400">Last Sync</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">{formatRelativeTime(pipeline.lastSyncAt)}</p>
            <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(pipeline.lastSyncAt)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Records Synced</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">
              {pipeline.status === 'error' ? '—' : pipeline.recordCount.toLocaleString()}
            </p>
          </div>
        </div>

        {pipeline.errorMessage && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs font-medium text-red-700">Error</p>
            <p className="text-xs text-red-600 mt-0.5">{pipeline.errorMessage}</p>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={handleSync}
            disabled={syncing}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing…' : 'Trigger Sync'}
          </button>
        </div>
      </CardBody>
    </div>
  );
}

function SyncHistoryRow({ pipeline }) {
  const Icon = STATUS_CONFIG[pipeline.status]?.icon || CheckCircle;
  const color = STATUS_CONFIG[pipeline.status]?.color || 'text-gray-500';
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3 font-medium text-gray-900">{pipeline.source}</td>
      <td className="px-4 py-3">
        <span className={`flex items-center gap-1.5 text-xs font-medium ${color}`}>
          <Icon className="w-3.5 h-3.5" />
          {STATUS_CONFIG[pipeline.status]?.label || pipeline.status}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">{formatRelativeTime(pipeline.lastSyncAt)}</td>
      <td className="px-4 py-3 text-sm text-gray-600 text-right">
        {pipeline.status === 'error' ? '—' : pipeline.recordCount.toLocaleString()}
      </td>
      <td className="px-4 py-3 text-xs text-gray-500">
        {pipeline.errorMessage ? (
          <span className="text-red-600">{pipeline.errorMessage}</span>
        ) : (
          <span className="text-emerald-600">OK</span>
        )}
      </td>
    </tr>
  );
}

export default function PipelinesPage() {
  const { data: pipelines, loading, error, refetch } = useApi('/pipelines');
  const [localPipelines, setLocalPipelines] = useState(null);

  const displayPipelines = localPipelines || pipelines;

  const handleSync = async (id) => {
    const res = await api.post(`/pipelines/${id}/sync`, {});
    const updated = res.data;
    setLocalPipelines(prev => {
      const base = prev || pipelines || [];
      return base.map(p => p.id === id ? updated : p);
    });
    return updated;
  };

  if (loading) return <LoadingSpinner message="Loading pipeline data…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const healthy = displayPipelines?.filter(p => p.status === 'healthy').length || 0;
  const warning = displayPipelines?.filter(p => p.status === 'warning').length || 0;
  const errored = displayPipelines?.filter(p => p.status === 'error').length || 0;

  const handleSyncAll = async () => {
    for (const p of (displayPipelines || [])) {
      await handleSync(p.id).catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pipeline Status Monitor</h1>
          <p className="mt-1 text-sm text-gray-500">
            Live integration sync status — AGDA, Visma Net, NextProject, MES
          </p>
        </div>
        <button onClick={handleSyncAll} className="btn-secondary flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Sync All
        </button>
      </div>

      {/* Status summary */}
      <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
        <Activity className="w-5 h-5 text-gray-400 flex-shrink-0" />
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-sm text-gray-700"><strong>{healthy}</strong> healthy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-sm text-gray-700"><strong>{warning}</strong> warning</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <span className="text-sm text-gray-700"><strong>{errored}</strong> error</span>
          </div>
        </div>
        <div className="ml-auto">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs text-gray-500">Live monitoring</span>
          </div>
        </div>
      </div>

      {/* Pipeline cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayPipelines?.map(pipeline => (
          <PipelineCard key={pipeline.id} pipeline={pipeline} onSync={handleSync} />
        ))}
      </div>

      {/* Sync details table */}
      <Card>
        <CardBody className="border-b border-gray-100 py-4">
          <h2 className="text-base font-semibold text-gray-900">Sync Status Summary</h2>
        </CardBody>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Source</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Last Sync</th>
                <th className="px-4 py-3 text-right">Records</th>
                <th className="px-4 py-3 text-left">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {displayPipelines?.map(p => (
                <SyncHistoryRow key={p.id} pipeline={p} />
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
