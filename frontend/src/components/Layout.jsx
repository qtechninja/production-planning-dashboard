import { NavLink } from 'react-router-dom';
import { BarChart3, FolderKanban, Gauge, AlertTriangle, GitMerge, Activity } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Dashboard', icon: Gauge, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/capacity', label: 'Capacity', icon: BarChart3 },
  { to: '/risk', label: 'Risk', icon: AlertTriangle },
  { to: '/pipelines', label: 'Pipelines', icon: GitMerge },
];

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 bg-primary-600 rounded-lg">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-gray-900 leading-none">ProdPlan</span>
                <span className="block text-xs text-gray-500 leading-none">Production Dashboard</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-xs text-gray-400 text-center">
            Production Planning Dashboard — Live ERP sync data
          </p>
        </div>
      </footer>
    </div>
  );
}
