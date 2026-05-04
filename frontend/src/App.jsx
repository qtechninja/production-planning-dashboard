import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastProvider } from './components/ui/Toast';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import CapacityPage from './pages/CapacityPage';
import RiskPage from './pages/RiskPage';
import PipelinesPage from './pages/PipelinesPage';

export default function App() {
  return (
    <ToastProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/capacity" element={<CapacityPage />} />
          <Route path="/risk" element={<RiskPage />} />
          <Route path="/pipelines" element={<PipelinesPage />} />
        </Routes>
      </Layout>
    </ToastProvider>
  );
}
