import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const initialRegisterForm = {
  name: '',
  email: '',
  password: '',
  phoneNumber: '',
  address: '',
};

const inputClassName = 'w-full rounded-2xl border border-[#f3c3da] bg-[#fff9fc] px-4 py-3 text-[#38393a] outline-none transition focus:border-[#eb1d8b] focus:ring-4 focus:ring-[#f8c6df]';
const invalidInputClassName = 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-100';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

const validateEmail = (value) => {
  if (!value.trim()) {
    return 'Mail ID is required.';
  }

  if (!emailPattern.test(value.trim())) {
    return 'Enter a valid mail ID.';
  }

  return '';
};

const validatePassword = (value) => {
  if (!value) {
    return 'Password is required.';
  }

  if (!passwordPattern.test(value)) {
    return 'Password must be 8+ characters and include uppercase, lowercase, number, and special character.';
  }

  return '';
};

const validateLoginPassword = (value) => {
  if (!value) {
    return 'Password is required.';
  }

  return '';
};

const CustomerAuth = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { API_BASE_URL, adminAuth, customerAuth, loginAdmin, loginCustomer } = useAuth();
  const initialRole = location.state?.role === 'admin' || location.pathname === '/admin/login';
  const [isAdmin, setIsAdmin] = useState(initialRole);
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [warnings, setWarnings] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const destination = location.state?.from || '/';
  const isRegisterPage = location.pathname === '/register';

  useEffect(() => {
    setIsAdmin(location.state?.role === 'admin' || location.pathname === '/admin/login');
  }, [location.pathname, location.state]);

  useEffect(() => {
    setWarnings({});
    setError('');
  }, [isAdmin, isRegisterPage]);

  useEffect(() => {
    if (isAdmin && adminAuth?.token) {
      navigate('/admin/dashboard', { replace: true });
      return;
    }

    if (!isAdmin && customerAuth?.token) {
      navigate(destination, { replace: true });
    }
  }, [adminAuth, customerAuth, destination, isAdmin, navigate]);

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    const nextWarnings = {
      identifier: isAdmin ? '' : validateEmail(loginForm.identifier),
      password: validateLoginPassword(loginForm.password),
    };

    if (nextWarnings.identifier || nextWarnings.password) {
      setWarnings(nextWarnings);
      setError('Please fix the highlighted fields.');
      return;
    }

    setLoading(true);
    setError('');
    setWarnings({});

    try {
      const trimmedIdentifier = loginForm.identifier.trim();
      if (isAdmin) {
        const { data } = await axios.post(`${API_BASE_URL}/admin/login`, {
          username: trimmedIdentifier,
          password: loginForm.password,
        });
        loginAdmin(data);
        navigate('/admin/dashboard', { replace: true });
      } else {
        const { data } = await axios.post(`${API_BASE_URL}/customers/login`, {
          email: trimmedIdentifier,
          password: loginForm.password,
        });
        loginCustomer(data);
        navigate(destination, { replace: true });
      }
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    const nextWarnings = {
      email: validateEmail(registerForm.email),
      password: validatePassword(registerForm.password),
    };

    if (nextWarnings.email || nextWarnings.password) {
      setWarnings(nextWarnings);
      setError('Please fix the highlighted fields.');
      return;
    }

    setLoading(true);
    setError('');
    setWarnings({});

    try {
      const { data } = await axios.post(`${API_BASE_URL}/customers/register`, registerForm);
      loginCustomer(data);
      navigate(destination, { replace: true });
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl py-8">
      <div className="rounded-[2rem] border border-[#f4bfd8] bg-white/95 p-8 shadow-[0_24px_60px_rgba(64,64,65,0.12)] backdrop-blur-sm">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#eb1d8b]">
            {isRegisterPage ? 'Create new account' : 'Login'}
          </p>
          {isRegisterPage && (
            <h2 className="mt-3 text-3xl font-black text-[#38393a]">Create new account</h2>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isRegisterPage ? (
          <form className="space-y-5" onSubmit={handleRegisterSubmit}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4d4d4f]">Name</label>
              <input
                type="text"
                required
                value={registerForm.name}
                onChange={(event) => setRegisterForm((current) => ({ ...current, name: event.target.value }))}
                className={inputClassName}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4d4d4f]">Mail ID</label>
              <input
                type="email"
                required
                value={registerForm.email}
                onChange={(event) => {
                  const value = event.target.value;
                  setRegisterForm((current) => ({ ...current, email: value }));
                  setWarnings((current) => ({ ...current, email: value ? validateEmail(value) : '' }));
                }}
                className={`${inputClassName} ${warnings.email ? invalidInputClassName : ''}`}
              />
              {warnings.email && <p className="mt-2 text-sm text-red-600">{warnings.email}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4d4d4f]">Phone</label>
              <input
                type="tel"
                required
                value={registerForm.phoneNumber}
                onChange={(event) => setRegisterForm((current) => ({ ...current, phoneNumber: event.target.value }))}
                className={inputClassName}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4d4d4f]">Address</label>
              <textarea
                required
                rows="3"
                value={registerForm.address}
                onChange={(event) => setRegisterForm((current) => ({ ...current, address: event.target.value }))}
                className={`${inputClassName} resize-none`}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4d4d4f]">Password</label>
              <input
                type="password"
                required
                value={registerForm.password}
                onChange={(event) => {
                  const value = event.target.value;
                  setRegisterForm((current) => ({ ...current, password: value }));
                  setWarnings((current) => ({ ...current, password: value ? validatePassword(value) : '' }));
                }}
                className={`${inputClassName} ${warnings.password ? invalidInputClassName : ''}`}
              />
              {warnings.password && <p className="mt-2 text-sm text-red-600">{warnings.password}</p>}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#eb1d8b] px-4 py-3 font-bold text-white shadow-[0_16px_30px_rgba(235,29,139,0.22)] transition hover:bg-[#d7187d] disabled:cursor-not-allowed disabled:bg-[#f3a3cc]"
            >
              {loading ? 'Creating...' : 'Create new account'}
            </button>
            <div className="rounded-2xl border border-[#ece8eb] bg-[#faf8f9] px-4 py-3 text-sm text-[#666769]">
              <Link to="/login" className="font-semibold text-[#eb1d8b] hover:text-[#c91473]">
                Sign in
              </Link>
            </div>
          </form>
        ) : (
          <form className="space-y-5" onSubmit={handleLoginSubmit}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4d4d4f]">
                {isAdmin ? 'Admin ID' : 'Mail ID'}
              </label>
              <input
                type={isAdmin ? 'text' : 'email'}
                required
                value={loginForm.identifier}
                onChange={(event) => {
                  const value = event.target.value;
                  setLoginForm((current) => ({ ...current, identifier: value }));
                  setWarnings((current) => ({
                    ...current,
                    identifier: isAdmin ? '' : value ? validateEmail(value) : '',
                  }));
                }}
                className={`${inputClassName} ${warnings.identifier ? invalidInputClassName : ''}`}
                placeholder={isAdmin ? 'admin' : 'name@example.com'}
              />
              {warnings.identifier && <p className="mt-2 text-sm text-red-600">{warnings.identifier}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#4d4d4f]">Password</label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(event) => {
                  const value = event.target.value;
                  setLoginForm((current) => ({ ...current, password: value }));
                  setWarnings((current) => ({ ...current, password: value ? validateLoginPassword(value) : '' }));
                }}
                className={`${inputClassName} ${warnings.password ? invalidInputClassName : ''}`}
              />
              {warnings.password && <p className="mt-2 text-sm text-red-600">{warnings.password}</p>}
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#f5d5e5] bg-[#fff5fa] px-4 py-3">
              <span className="font-semibold text-[#38393a]">Admin?</span>
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={(event) => setIsAdmin(event.target.checked)}
                className="h-5 w-5 rounded border-[#d4d4d8] text-[#eb1d8b] focus:ring-[#f4bfd8]"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#eb1d8b] px-4 py-3 font-bold text-white shadow-[0_16px_30px_rgba(235,29,139,0.22)] transition hover:bg-[#d7187d] disabled:cursor-not-allowed disabled:bg-[#f3a3cc]"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
            <div className="rounded-2xl border border-[#ece8eb] bg-[#faf8f9] px-4 py-3 text-sm text-[#666769]">
              New customer?{' '}
              <Link to="/register" className="font-semibold text-[#eb1d8b] hover:text-[#c91473]">
                Create new account
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CustomerAuth;
