import { useState } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../hooks/useApi';
import { RagBadge } from '../components/ui/Badge';
import { Card, CardBody } from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';

const RAG_OPTIONS = ['ALL', 'GREEN', 'AMBER', 'RED'];

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });
}

function daysUntil(dateStr) {
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function DeadlineCell({ deadline }) {
  const days = daysUntil(deadline);
  if (days < 0) return <span className="text-red-600 font-medium text-xs">{Math.abs(days)}d overdue</span>;
  if (days <= 14) return <span className="text-amber-600 font-medium text-xs">{days}d left</span>;
  return <span className="text-gray-600 text-xs">{formatDate(deadline)}</span>;
}

function ProjectForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    status: initial?.status || 'active',
    percentComplete: initial?.percentComplete ?? 0,
    budgetHours: initial?.budgetHours || '',
    actualHours: initial?.actualHours ?? 0,
    deadline: initial?.deadline || '',
    ragStatus: initial?.ragStatus || 'GREEN',
    penaltyExposure: initial?.penaltyExposure ?? 0,
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.deadline) e.deadline = 'Deadline is required';
    if (!form.budgetHours || Number(form.budgetHours) <= 0) e.budgetHours = 'Budget hours must be positive';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      percentComplete: Number(form.percentComplete),
      budgetHours: Number(form.budgetHours),
      actualHours: Number(form.actualHours),
      penaltyExposure: Number(form.penaltyExposure),
    });
  };

  const field = (label, key, type = 'text', extra = {}) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        className={`input-field ${errors[key] ? 'border-red-400 focus:ring-red-400' : ''}`}
        value={form[key]}
        onChange={e => set(key, e.target.value)}
        {...extra}
      />
      {errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {field('Project Name', 'name')}
      <div className="grid grid-cols-2 gap-4">
        {field('Budget Hours', 'budgetHours', 'number', { min: 1 })}
        {field('Actual Hours', 'actualHours', 'number', { min: 0 })}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {field('% Complete', 'percentComplete', 'number', { min: 0, max: 100 })}
        {field('Deadline', 'deadline', 'date')}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">RAG Status</label>
          <select className="input-field" value={form.ragStatus} onChange={e => set('ragStatus', e.target.value)}>
            <option value="GREEN">Green</option>
            <option value="AMBER">Amber</option>
            <option value="RED">Red</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select className="input-field" value={form.status} onChange={e => set('status', e.target.value)}>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="paused">Paused</option>
          </select>
        </div>
      </div>
      {field('Penalty Exposure (NZD)', 'penaltyExposure', 'number', { min: 0 })}
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save Changes' : 'Create Project'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function ProjectsPage() {
  const { data: projects, loading, error, refetch } = useApi('/projects');
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [ragFilter, setRagFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState('deadline');
  const [sortDir, setSortDir] = useState('asc');
  const [editProject, setEditProject] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  if (loading) return <LoadingSpinner message="Loading projects…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const filtered = (projects || [])
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesRag = ragFilter === 'ALL' || p.ragStatus === ragFilter;
      return matchesSearch && matchesRag;
    })
    .sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (typeof va === 'string') va = va.toLowerCase(), vb = vb.toLowerCase();
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <ChevronUp className="w-3 h-3 opacity-0 group-hover:opacity-40" />;
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-primary-600" />
      : <ChevronDown className="w-3 h-3 text-primary-600" />;
  };

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await api.post('/projects', data);
      addToast('Project created successfully');
      setShowCreate(false);
      refetch();
    } catch (e) {
      addToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (data) => {
    setSaving(true);
    try {
      await api.put(`/projects/${editProject.id}`, data);
      addToast('Project updated');
      setEditProject(null);
      refetch();
    } catch (e) {
      addToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/projects/${deleteConfirm.id}`);
      addToast('Project deleted');
      setDeleteConfirm(null);
      refetch();
    } catch (e) {
      addToast(e.message, 'error');
    }
  };

  const ragCounts = {
    GREEN: projects?.filter(p => p.ragStatus === 'GREEN').length || 0,
    AMBER: projects?.filter(p => p.ragStatus === 'AMBER').length || 0,
    RED: projects?.filter(p => p.ragStatus === 'RED').length || 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="mt-1 text-sm text-gray-500">
            {projects?.length} active projects · {ragCounts.RED} red · {ragCounts.AMBER} amber · {ragCounts.GREEN} green
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      <Card>
        <div className="card-body border-b border-gray-100 flex flex-col sm:flex-row gap-3 py-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search projects…"
              className="input-field pl-9"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {RAG_OPTIONS.map(r => (
              <button
                key={r}
                onClick={() => setRagFilter(r)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                  ragFilter === r
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            message="No projects match your filters"
            description="Try adjusting the search or RAG filter"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  {[
                    { key: 'name', label: 'Project' },
                    { key: 'ragStatus', label: 'RAG' },
                    { key: 'percentComplete', label: '% Done' },
                    { key: 'actualHours', label: 'Hours' },
                    { key: 'deadline', label: 'Deadline' },
                    { key: 'penaltyExposure', label: 'Penalty' },
                  ].map(({ key, label }) => (
                    <th
                      key={key}
                      className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100 group select-none"
                      onClick={() => toggleSort(key)}
                    >
                      <span className="flex items-center gap-1">
                        {label}
                        <SortIcon col={key} />
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{p.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{p.status}</p>
                    </td>
                    <td className="px-4 py-3"><RagBadge status={p.ragStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${p.ragStatus === 'RED' ? 'bg-red-500' : p.ragStatus === 'AMBER' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${p.percentComplete}%` }}
                          />
                        </div>
                        <span className="text-gray-700 font-medium">{p.percentComplete}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <span className={p.actualHours > p.budgetHours ? 'text-red-600 font-medium' : ''}>
                        {p.actualHours}
                      </span>
                      <span className="text-gray-400">/{p.budgetHours}h</span>
                    </td>
                    <td className="px-4 py-3"><DeadlineCell deadline={p.deadline} /></td>
                    <td className="px-4 py-3">
                      {p.penaltyExposure > 0
                        ? <span className="text-red-600 font-medium text-xs">${p.penaltyExposure.toLocaleString()}</span>
                        : <span className="text-gray-400 text-xs">—</span>
                      }
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditProject(p)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(p)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Project">
        <ProjectForm onSave={handleCreate} onCancel={() => setShowCreate(false)} saving={saving} />
      </Modal>

      <Modal open={!!editProject} onClose={() => setEditProject(null)} title="Edit Project">
        {editProject && (
          <ProjectForm
            initial={editProject}
            onSave={handleEdit}
            onCancel={() => setEditProject(null)}
            saving={saving}
          />
        )}
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Project" size="sm">
        {deleteConfirm && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button className="btn-danger flex-1" onClick={handleDelete}>Delete</button>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
