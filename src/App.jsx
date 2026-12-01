import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard/Dashboard';
import ApiTesting from './pages/ApiTesting/ApiTesting';
import TrafficMonitor from './pages/TrafficMonitor/TrafficMonitor';
import MitmAnalysis from './pages/MitmAnalysis/MitmAnalysis';
import DataLeakage from './pages/DataLeakage/DataLeakage';
import Experiments from './pages/Experiments/Experiments';
import Methodology from './pages/Methodology/Methodology';
import { useHealth } from './hooks/useHealth';
import './styles/global.css';

export default function App() {
  const { status, loading, error, refresh } = useHealth(30000);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <MainLayout healthStatus={status} loading={loading} error={error} onRefreshHealth={refresh} />
          }
        >
          <Route index element={<Dashboard healthStatus={status} loading={loading} error={error} />} />
          <Route path="api-testing"  element={<ApiTesting />} />
          <Route path="traffic"      element={<TrafficMonitor />} />
          <Route path="mitm"         element={<MitmAnalysis />} />
          <Route path="data-leakage" element={<DataLeakage />} />
          <Route path="experiments"  element={<Experiments />} />
          <Route path="methodology"  element={<Methodology />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
