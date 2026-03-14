import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const validateAdminIdentifier = (value) => {
  if (!value.trim()) {
    return 'Username is required.';
  }

  return '';
};

const validatePassword = (value) => {
  if (!value) {
    return 'Password is required.';
  }

  return '';
};

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [warnings, setWarnings] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { API_BASE_URL, adminAuth, loginAdmin } = useAuth();

  useEffect(() => {
    if (adminAuth?.token) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [adminAuth, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const nextWarnings = {
      username: validateAdminIdentifier(username),
      password: validatePassword(password),
    };

    if (nextWarnings.username || nextWarnings.password) {
      setWarnings(nextWarnings);
      setError('Please fix the highlighted fields.');
      return;
    }

    setLoading(true);
    setError('');
    setWarnings({});

    try {
      const { data } = await axios.post(`${API_BASE_URL}/admin/login`, { username, password });
      loginAdmin(data);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
            Admin Login
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Selyaa Garments Management System
          </p>
          <p className="mt-3 text-center text-xs text-gray-500">
            Demo admin: username <span className="font-semibold">admin</span> and password <span className="font-semibold">password</span>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm">{error}</div>}
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label className="sr-only">Username</label>
              <input
                name="username"
                type="text"
                required
                className={`appearance-none rounded-md relative block w-full px-3 py-3 border placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm ${warnings.username ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                placeholder="Username"
                value={username}
                onChange={(e) => {
                  const value = e.target.value;
                  setUsername(value);
                  setWarnings((current) => ({ ...current, username: value ? validateAdminIdentifier(value) : '' }));
                }}
              />
              {warnings.username && <p className="mt-2 text-sm text-red-600">{warnings.username}</p>}
            </div>
            <div>
              <label className="sr-only">Password</label>
              <input
                name="password"
                type="password"
                required
                className={`appearance-none rounded-md relative block w-full px-3 py-3 border placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm ${warnings.password ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  const value = e.target.value;
                  setPassword(value);
                  setWarnings((current) => ({ ...current, password: value ? validatePassword(value) : '' }));
                }}
              />
              {warnings.password && <p className="mt-2 text-sm text-red-600">{warnings.password}</p>}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:bg-gray-400"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
