import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function hydrate() {
      localStorage.removeItem('azurelagoon_user_token');
      const adminToken = localStorage.getItem('azurelagoon_admin_token');

      if (adminToken) {
        try {
          const { data } = await api.get('/auth/admin/me');
          if (data.success) setAdmin(data.admin);
        } catch {
          localStorage.removeItem('azurelagoon_admin_token');
        }
      }

      setLoading(false);
    }

    hydrate();
  }, []);

  async function loginAdmin(email, password) {
    const { data } = await api.post('/auth/admin/login', { email, password });
    localStorage.setItem('azurelagoon_admin_token', data.token);
    setAdmin(data.admin);
    return data.admin;
  }

  function logoutAdmin() {
    localStorage.removeItem('azurelagoon_admin_token');
    setAdmin(null);
  }

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
