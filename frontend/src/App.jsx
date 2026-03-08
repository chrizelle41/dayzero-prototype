import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import CareerSelection from './pages/CareerSelection';
import TrainingDashboard from './pages/TrainingDashboard';
import TaskWorkspace from './pages/TaskWorkspace';
import ReviewScreen from './pages/ReviewScreen';
import AdminDashboard from './pages/AdminDashboard';
import InternAnalytics from './pages/InternAnalytics';

function Protected({ children, requireRole }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (requireRole && user.role !== requireRole) {
    return user.role === 'manager' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/career-selection"
        element={
          <Protected requireRole="intern">
            <CareerSelection />
          </Protected>
        }
      />
      <Route
        path="/dashboard"
        element={
          <Protected requireRole="intern">
            <TrainingDashboard />
          </Protected>
        }
      />
      <Route
        path="/task/:taskId"
        element={
          <Protected requireRole="intern">
            <TaskWorkspace />
          </Protected>
        }
      />
      <Route
        path="/review"
        element={
          <Protected requireRole="intern">
            <ReviewScreen />
          </Protected>
        }
      />
      <Route
        path="/admin"
        element={
          <Protected requireRole="manager">
            <AdminDashboard />
          </Protected>
        }
      />
      <Route
        path="/admin/intern/:userId"
        element={
          <Protected requireRole="manager">
            <InternAnalytics />
          </Protected>
        }
      />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
