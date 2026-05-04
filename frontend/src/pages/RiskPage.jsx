import { useApi } from '../hooks/useApi';
import { RagBadge } from '../components/ui/Badge';
import { Card, CardBody } from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import { AlertTriangle, DollarSign, Clock } from 'lucide-react';

const DELAY_BANDS = ['High', 'Medium', 'Low'];
const EXPOSURE_BANDS = ['High', 'Medium', 'Low'];

const CELL_COLORS = {
  red: { bg: 'bg-red-50', border: 'border-red-200', label: 'bg-red-500' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', label: 'bg-amber-500' },
  green: { bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'bg-emerald-500' },
};

const CELL_RISK_MAP = {
  'Low-Low': 'green', 'Low-Medium': 'green', 'Low-High': 'amber',
  'Medium-Low': 'amber', 'Medium-Medium': 'amber', 'Medium-High': 'red',
  'High-Low': 'amber', 'High-Medium': 'red', 'High-High': 'red',
};

function ProjectChip({ project }) {
  return (
    <div className="group relative">
      <div
        className={`text-xs px-2 py-1 rounded-lg font-medium cursor-default border transition-shadow hover:shadow-md ${
          project.ragStatus === 'RED'
            ? 'bg-red-100 text-red-800 border-red-200'
            : project.ragStatus === 'AMBER'
            ? 'bg-amber-100 text-amber-800 border-amber-200'
            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
        }`}
        title={project.name}
      >
        {project.name.length > 22 ? project.name.slice(0, 22) + '…' : project.name}
      </div>
      {/* Tooltip */}
      <div className="absolute z-10 bottom-full left-0 mb-1 hidden group-hover:block">
        <div className="bg-gray-900 text-white text-xs rounded-lg p-3 w-56 shadow-xl">
          <p className="font-semibold mb-1">{project.name}</p>
          <p>Delay probability: {Math.round(project.delayProbability * 100)}%</p>
          <p>Penalty: ${project.penaltyExposure.toLocaleString()}</p>
          <p>Deadline: {new Date(project.deadline).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          {project.weeksAtRisk > 0 && <p className="text-red-300">{project.weeksAtRisk}w overdue</p>}
        </div>
      </div>
    </div>
  );
}

function HeatMapCell({ delayBand, exposureBand, projects }) {
  const riskKey = `${delayBand}-${exposureBand}`;
  const risk = CELL_RISK_MAP[riskKey] || 'amber';
  const { bg, border } = CELL_COLORS[risk];

  const cellProjects = projects.filter(
    p => p.delayBand === delayBand && p.exposureBand === exposureBand
  );

  return (
    <div className={`border-2 rounded-xl p-3 min-h-[100px] ${bg} ${border}`}>
      <div className="flex flex-wrap gap-1">
        {cellProjects.length === 0 ? (
          <p className="text-xs text-gray-400 italic">No projects</p>
        ) : (
          cellProjects.map(p => <ProjectChip key={p.id} project={p} />)
        )}
      </div>
    </div>
  );
}

export default function RiskPage() {
  const { data: projects, loading, error, refetch } = useApi('/risk');

  if (loading) return <LoadingSpinner message="Loading risk data…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!projects?.length) return <EmptyState message="No risk data available" />;

  const totalExposure = projects.reduce((s, p) => s + p.penaltyExposure, 0);
  const redCount = projects.filter(p => p.overallRisk === 'red').length;
  const overdueProjects = projects.filter(p => p.weeksAtRisk > 0);

  const sortedByRisk = [...projects].sort((a, b) => b.delayProbability - a.delayProbability);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Deadline Risk Heat Map</h1>
        <p className="mt-1 text-sm text-gray-500">
          Delay probability × penalty exposure — 2% per week late
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Total Penalty Exposure</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  ${(totalExposure / 1000).toFixed(0)}K
                </p>
              </div>
              <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-red-500" />
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">High Risk Projects</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{redCount}</p>
              </div>
              <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Currently Overdue</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">{overdueProjects.length}</p>
              </div>
              <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Heat Map */}
      <Card>
        <CardBody className="border-b border-gray-100 py-4">
          <h2 className="text-base font-semibold text-gray-900">Risk Matrix</h2>
          <p className="text-xs text-gray-500 mt-0.5">Hover project chips for details</p>
        </CardBody>
        <CardBody>
          <div className="flex gap-4">
            {/* Y-axis label */}
            <div className="flex flex-col justify-around text-xs text-gray-500 font-medium w-16 text-right pr-2">
              {DELAY_BANDS.map(band => (
                <span key={band} className="py-2">{band}</span>
              ))}
            </div>
            <div className="flex-1">
              {/* Column headers */}
              <div className="grid grid-cols-3 gap-3 mb-2">
                {EXPOSURE_BANDS.map(band => (
                  <div key={band} className="text-center text-xs font-medium text-gray-500">{band}</div>
                ))}
              </div>
              {/* Grid rows */}
              {DELAY_BANDS.map(delayBand => (
                <div key={delayBand} className="grid grid-cols-3 gap-3 mb-3">
                  {EXPOSURE_BANDS.map(exposureBand => (
                    <HeatMapCell
                      key={`${delayBand}-${exposureBand}`}
                      delayBand={delayBand}
                      exposureBand={exposureBand}
                      projects={projects}
                    />
                  ))}
                </div>
              ))}
              {/* Axis labels */}
              <div className="flex justify-between text-xs text-gray-400 px-1 mt-1">
                <span>Low Penalty Exposure →</span>
                <span>← High Penalty Exposure</span>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
            <span className="text-xs text-gray-500 font-medium">Risk Level:</span>
            {[
              { color: 'bg-emerald-500', label: 'Low Risk' },
              { color: 'bg-amber-500', label: 'Medium Risk' },
              { color: 'bg-red-500', label: 'High Risk' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-full ${color}`} />
                <span className="text-xs text-gray-600">{label}</span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Risk Table */}
      <Card>
        <CardBody className="border-b border-gray-100 py-4">
          <h2 className="text-base font-semibold text-gray-900">Projects by Risk Priority</h2>
        </CardBody>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Project</th>
                <th className="px-4 py-3 text-left">RAG</th>
                <th className="px-4 py-3 text-right">Delay Prob.</th>
                <th className="px-4 py-3 text-right">Penalty Exposure</th>
                <th className="px-4 py-3 text-right">Deadline</th>
                <th className="px-4 py-3 text-left">Overall Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedByRisk.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-4 py-3"><RagBadge status={p.ragStatus} /></td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${p.delayProbability > 0.66 ? 'bg-red-500' : p.delayProbability > 0.33 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${p.delayProbability * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-700 w-8">{Math.round(p.delayProbability * 100)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.penaltyExposure > 0
                      ? <span className="text-red-600 font-medium">${p.penaltyExposure.toLocaleString()}</span>
                      : <span className="text-gray-400">—</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {p.daysUntilDeadline < 0
                      ? <span className="text-red-600 font-medium">{Math.abs(p.daysUntilDeadline)}d overdue</span>
                      : <span className={p.daysUntilDeadline <= 14 ? 'text-amber-600 font-medium' : 'text-gray-600'}>
                          {p.daysUntilDeadline}d left
                        </span>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                      p.overallRisk === 'red' ? 'bg-red-50 text-red-700'
                      : p.overallRisk === 'amber' ? 'bg-amber-50 text-amber-700'
                      : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {p.overallRisk === 'red' ? 'High' : p.overallRisk === 'amber' ? 'Medium' : 'Low'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
