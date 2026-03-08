import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import { CheckCircle } from 'lucide-react';

const TASK_ORDER = ['t001', 't002', 't003', 't004', 't005'];

function isUnlocked(taskId, completedTaskIds) {
  const idx = TASK_ORDER.indexOf(taskId);
  if (idx <= 0) return true;
  return completedTaskIds.includes(TASK_ORDER[idx - 1]);
}

export default function TrainingDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/training/plan/${user.userId}`)
      .then(({ data }) => setPlan(data))
      .catch(() => setPlan({ weeks: [], completedTaskIds: [] }))
      .finally(() => setLoading(false));
  }, [user.userId]);

  const completedTaskIds = plan?.completedTaskIds || [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-amdocs-blue">Your training plan</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{user?.name}</span>
            <Button variant="secondary" onClick={() => { logout(); navigate('/login'); }}>Logout</Button>
          </div>
        </div>
        <p className="text-gray-600 mb-6">Two-week personalized roadmap. Click a task to open it in the workspace.</p>
        {plan?.weeks?.map((week, wi) => (
          <Card key={wi} className="mb-6">
            <h2 className="text-lg font-semibold text-amdocs-blue mb-4">{week.title}</h2>
            <div className="space-y-3">
              {week.days?.map((day, di) => (
                <div key={di} className="border-l-4 border-amdocs-teal pl-4 py-2">
                  <p className="font-medium text-gray-800">Day {day.day}: {day.focus}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {day.taskIds?.map((taskId) => {
                      const completed = completedTaskIds.includes(taskId);
                      const unlocked = isUnlocked(taskId, completedTaskIds);
                      return (
                        <span key={taskId} className="inline-flex items-center gap-1">
                          {completed ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-green-100 text-green-800 text-sm">
                              <CheckCircle className="w-4 h-4" /> Task {taskId} – Done
                            </span>
                          ) : unlocked ? (
                            <Link to={`/task/${taskId}`}>
                              <Button variant="outline" className="text-sm py-1">
                                Task {taskId}
                              </Button>
                            </Link>
                          ) : (
                            <span className="px-3 py-1 rounded-lg bg-gray-100 text-gray-500 text-sm cursor-not-allowed">
                              Task {taskId} – Complete previous first
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
