import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const CAREER_PATHS = [
  { id: 'backend', label: 'Backend Engineering' },
  { id: 'frontend', label: 'Frontend Development' },
  { id: 'devops', label: 'DevOps / CI/CD' },
  { id: 'cloud', label: 'Cloud Infrastructure' },
  { id: 'data', label: 'Data Engineering' },
  { id: 'ai', label: 'Artificial Intelligence / Machine Learning' },
];

export default function CareerSelection() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggle = (id) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const handleContinue = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/training/generate-plan`, {
        userId: user.userId,
        careerPaths: selected,
        teamContext: {},
      });
      navigate('/dashboard');
    } catch {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-amdocs-blue">Choose your career focus</h1>
          <span className="text-gray-600">{user?.name}</span>
        </div>
        <Card className="mb-6">
          <p className="text-gray-600 mb-6">Select one or more areas. This helps personalize your training plan.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CAREER_PATHS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={`p-4 rounded-xl border-2 text-left transition ${
                  selected.includes(p.id) ? 'border-amdocs-teal bg-amdocs-light' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </Card>
        <div className="flex justify-end">
          <Button onClick={handleContinue} disabled={loading}>
            {loading ? 'Generating plan…' : 'Continue to training plan'}
          </Button>
        </div>
      </div>
    </div>
  );
}
