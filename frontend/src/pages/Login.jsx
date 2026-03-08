import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';

const DEMO_USERS = [
  { email: 'intern1@amdocs.com', name: 'John Doe', role: 'intern' },
  { email: 'intern2@amdocs.com', name: 'Jane Smith', role: 'intern' },
  { email: 'manager1@amdocs.com', name: 'Sarah Johnson', role: 'manager' },
  { email: 'manager2@amdocs.com', name: 'Mike Chen', role: 'manager' },
];

export default function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate(user.role === 'manager' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (email) => {
    setError('');
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/login`, { email });
      login(data);
      if (data.role === 'intern') navigate('/career-selection');
      else navigate('/admin');
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amdocs-blue to-amdocs-teal flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-amdocs-blue">Amdocs DayZero</h1>
          <p className="text-gray-600 mt-1">Sign in with your Amdocs account</p>
        </div>
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        <div className="space-y-3">
          {DEMO_USERS.map((u) => (
            <button
              key={u.email}
              type="button"
              onClick={() => handleLogin(u.email)}
              disabled={loading}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200 hover:border-amdocs-teal hover:bg-amdocs-light transition text-left"
            >
              <span className="font-medium">{u.name}</span>
              <span className="text-sm text-gray-500">{u.role}</span>
            </button>
          ))}
        </div>
        {loading && (
          <div className="flex justify-center mt-4">
            <Spinner />
          </div>
        )}
      </Card>
    </div>
  );
}
