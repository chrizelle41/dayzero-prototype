import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import Card from '../components/ui/Card';
import SkillRadarChart from '../components/SkillRadarChart';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';

export default function InternAnalytics() {
  const { userId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/admin/intern-analytics/${userId}`)
      .then(({ data: d }) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/admin" className="text-amdocs-teal hover:underline mb-4 inline-block">← Back to interns</Link>
        <h1 className="text-2xl font-bold text-amdocs-blue mb-2">{data.name}</h1>
        <p className="text-gray-600 mb-8">Skill profile and readiness</p>

        <Card className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Readiness score</h2>
          <p className="text-4xl font-bold text-amdocs-teal">{data.readinessScore}%</p>
          <p className="text-sm text-gray-500 mt-1">Tasks completed: {data.tasksCompleted} · Avg iterations: {data.averageIterations}</p>
        </Card>

        <Card className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Skill profile</h2>
          <SkillRadarChart data={data.skillProfile} />
        </Card>

        <div className="grid sm:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Strengths</h2>
            <ul className="list-disc list-inside text-gray-600 space-y-1">
              {(data.strengths || []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Areas for improvement</h2>
            <ul className="list-disc list-inside text-gray-600 space-y-1">
              {(data.improvements || []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
