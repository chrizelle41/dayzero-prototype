import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import Card from '../components/ui/Card';
import CodeEditor from '../components/CodeEditor';
import UnblockMeMockup from '../components/UnblockMeMockup';
import Spinner from '../components/ui/Spinner';

export default function TaskWorkspace() {
  const { taskId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/tasks/${taskId}`)
      .then(({ data }) => setTask(data))
      .catch(() => setTask(null))
      .finally(() => setLoading(false));
  }, [taskId]);

  const handleSubmit = async (code) => {
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API_BASE_URL}/tasks/submit`, {
        taskId,
        userId: user.userId,
        code,
      });
      navigate('/review', { state: { review: data, taskTitle: task?.title } });
    } catch {
      setSubmitting(false);
    }
  };

  if (loading || !task) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-6xl mx-auto flex gap-6">
        <div className="flex-1 min-w-0">
          <Card className="mb-4">
            <h1 className="text-xl font-bold text-amdocs-blue">{task.title}</h1>
            <p className="text-gray-600 mt-2">{task.description}</p>
            <p className="text-sm text-gray-500 mt-2">Estimated: {task.estimatedTime}</p>
            {task.hints?.length > 0 && (
              <div className="mt-3 text-sm text-gray-600">
                <span className="font-medium">Hints:</span>
                <ul className="list-disc list-inside mt-1">
                  {task.hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
          <CodeEditor starterCode={task.starterCode} onSubmit={handleSubmit} loading={submitting} />
        </div>
        <div className="w-80 shrink-0 hidden lg:block">
          <UnblockMeMockup />
        </div>
      </div>
    </div>
  );
}
