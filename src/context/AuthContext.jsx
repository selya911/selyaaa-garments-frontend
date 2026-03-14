import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const CUSTOMER_STORAGE_KEY = 'customerAuth';
const ADMIN_STORAGE_KEY = 'adminAuth';
const API_BASE_URL = 'http://localhost:5000/api';

const readStoredAuth = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Failed to read ${key}`, error);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [customerAuth, setCustomerAuth] = useState(() => readStoredAuth(CUSTOMER_STORAGE_KEY));
  const [adminAuth, setAdminAuth] = useState(() => readStoredAuth(ADMIN_STORAGE_KEY));
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const restoreSessions = async () => {
      const nextCustomerAuth = readStoredAuth(CUSTOMER_STORAGE_KEY);
      const nextAdminAuth = readStoredAuth(ADMIN_STORAGE_KEY);

      if (nextCustomerAuth?.token) {
        try {
          const { data } = await axios.get(`${API_BASE_URL}/customers/profile`, {
            headers: { Authorization: `Bearer ${nextCustomerAuth.token}` },
          });
          setCustomerAuth({ ...data, token: nextCustomerAuth.token });
        } catch (error) {
          localStorage.removeItem(CUSTOMER_STORAGE_KEY);
          setCustomerAuth(null);
        }
      }

      if (nextAdminAuth?.token) {
        try {
          const { data } = await axios.get(`${API_BASE_URL}/admin/profile`, {
            headers: { Authorization: `Bearer ${nextAdminAuth.token}` },
          });
          setAdminAuth({ ...data, token: nextAdminAuth.token });
        } catch (error) {
          localStorage.removeItem(ADMIN_STORAGE_KEY);
          setAdminAuth(null);
        }
      }

      setAuthReady(true);
    };

    restoreSessions();
  }, []);

  const loginCustomer = (payload) => {
    localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(payload));
    setCustomerAuth(payload);
  };

  const logoutCustomer = () => {
    localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    setCustomerAuth(null);
  };

  const loginAdmin = (payload) => {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(payload));
    setAdminAuth(payload);
  };

  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setAdminAuth(null);
  };

  return (
    <AuthContext.Provider
      value={{
        API_BASE_URL,
        adminAuth,
        authReady,
        customerAuth,
        loginAdmin,
        loginCustomer,
        logoutAdmin,
        logoutCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
