import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/admin/interns`)
      .then(({ data }) => setInterns(data))
      .catch(() => setInterns([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-amdocs-blue">Intern analytics</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{user?.name}</span>
            <Button variant="secondary" onClick={logout}>Logout</Button>
          </div>
        </div>
        <Card>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Interns</h2>
          {loading ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 text-left text-gray-600 text-sm">
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Email</th>
                    <th className="pb-2">Tasks completed</th>
                    <th className="pb-2">Readiness</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {interns.map((i) => (
                    <tr key={i.userId} className="border-b border-gray-100">
                      <td className="py-3 font-medium">{i.name}</td>
                      <td className="py-3 text-gray-600">{i.email}</td>
                      <td className="py-3">{i.tasksCompleted}</td>
                      <td className="py-3">
                        <span className={`font-semibold ${i.readinessScore >= 80 ? 'text-green-600' : i.readinessScore >= 60 ? 'text-amber-600' : 'text-gray-600'}`}>
                          {i.readinessScore}%
                        </span>
                      </td>
                      <td className="py-3">
                        <Link to={`/admin/intern/${i.userId}`}>
                          <Button variant="outline" className="text-sm py-1">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
